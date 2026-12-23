require('dotenv').config()
const express  = require('express')
const cors     = require('cors')
const bcrypt   = require('bcrypt')
const jwt      = require('jsonwebtoken')
const rateLimit = require('express-rate-limit')
const passport = require('./config/passport')
const multer   = require('multer')
const path     = require('path')
const fs       = require('fs')

const supabase    = require('./config/supabase')
const User        = require('./models/User')
const Spot        = require('./models/Spot')
const Booking     = require('./models/Booking')
const Review      = require('./models/Review')
const Transaction = require('./models/Transaction')
const auth        = require('./middleware/authMiddleware')
const requireRole = require('./middleware/roleMiddleware')

const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY)

// ── Upload directories ─────────────────────────────────────────────────────
;['uploads/avatars', 'uploads/spots'].forEach(d =>
  fs.mkdirSync(path.join(__dirname, d), { recursive: true })
)

const IMAGE_TYPES = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' }
const MAX_SPOT_IMAGES = 5

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, req.uploadDir || 'uploads')),
  // The extension comes from the checked type, never from the uploaded name.
  filename:    (req, file, cb) =>
    cb(null, `${Date.now()}-${Math.random().toString(36).slice(2)}${IMAGE_TYPES[file.mimetype]}`),
})
const upload = multer({
  storage,
  limits:     { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) =>
    IMAGE_TYPES[file.mimetype] ? cb(null, true) : cb(new Error('Use a JPG, PNG or WebP image')),
})

const app = express()
app.use(cors({ origin: process.env.CLIENT_URL || 'http://localhost:5173' }))
// Stripe signs the exact bytes it sends, so this route has to read the body before express.json().
app.post('/api/payments/webhook', express.raw({ type: 'application/json' }), stripeWebhook)
app.use(express.json())
app.use(passport.initialize())
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

const authLimiter     = rateLimit({ windowMs: 15 * 60 * 1000, max: 20,  message: { message: 'Too many attempts, try again in 15 minutes' } })
const registerLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 10,  message: { message: 'Too many registrations from this IP' } })

const sign = (user) =>
  jwt.sign({ id: user.id, email: user.email, role: user.role, name: user.name }, process.env.JWT_SECRET, { expiresIn: '7d' })

// ── helpers ────────────────────────────────────────────────────────────────
async function createNotification(userId, type, message, link = null) {
  await supabase.from('notifications').insert({ user_id: userId, type, message, link })
}

async function transitionBookings() {
  const now = new Date().toISOString()
  await supabase.from('bookings')
    .update({ status: 'active' })
    .eq('status', 'paid')
    .lte('start_time', now)
    .gt('end_time', now)
  await supabase.from('bookings')
    .update({ status: 'completed' })
    .in('status', ['paid', 'active'])
    .lte('end_time', now)

  // A request that was never answered, or never paid, ends when its start time passes.
  // Each update only returns the rows it changed, so the driver is told once.
  const expire = async (status, type, message) => {
    const { data } = await supabase.from('bookings')
      .update({ status: 'cancelled' })
      .eq('status', status)
      .lte('start_time', now)
      .select('id, driver_id, spots(title)')
    for (const b of data || []) {
      await createNotification(b.driver_id, type, message(b.spots?.title || 'the space'), `/driver/bookings/${b.id}`)
    }
  }
  await expire('pending', 'request_expired', t => `The host didn’t answer your request for ${t} in time. You haven’t been charged.`)
  await expire('approved', 'approval_expired', t => `Your booking at ${t} was released because it wasn’t paid before it started.`)
}

// Booking and hosting need an approved ID. Reads the database because the token can be a week old.
async function requireApproved(req, res, next) {
  try {
    if (req.user.role === 'admin') return next()
    const user = await User.findById(req.user.id)
    if (user?.kyc_status !== 'approved') return res.status(403).json({ message: 'Your ID needs to be approved first' })
    req.account = user
    next()
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}

const LIVE = ['pending', 'approved', 'paid', 'active']
const VEHICLE_SIZES = ['sedan', 'suv', 'van', 'truck'] // smallest first

const publicSpot = ({ host_phone, ...spot }) => spot

// Each side sees the other's phone and email only once the booking is paid.
function visibleBooking(booking, viewer) {
  if (viewer.role === 'admin' || ['paid', 'active', 'completed'].includes(booking.status)) return booking
  const { driver_phone, driver_email, host_phone, host_email, ...rest } = booking
  return rest
}

// Opening hours repeat daily and may run past midnight. A booking has to fit inside one opening.
function fitsOpeningHours(spot, start, end) {
  if (!spot.available_from || !spot.available_to) return true
  const DAY = 24 * 60
  const minutes = t => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
  const from = minutes(spot.available_from)
  const open = (minutes(spot.available_to) - from + DAY) % DAY || DAY
  if (open === DAY) return true
  const startMin = (start.getUTCHours() * 60 + start.getUTCMinutes() + 6 * 60) % DAY // Dhaka is UTC+6
  return (startMin - from + DAY) % DAY + (end - start) / 60000 <= open
}

// Refunds first, then cancels: if Stripe refuses, the booking stays as it was and the caller hears about it.
// Returns 'changed' when the booking moved on in the meantime.
async function cancelBooking(booking, by, { link = true } = {}) {
  const paid = booking.status === 'paid'
  if (paid && booking.stripe_payment_id) {
    try {
      await stripe.refunds.create({ payment_intent: booking.stripe_payment_id })
    } catch (err) {
      if (err.code !== 'charge_already_refunded') throw err
    }
  }
  const updated = await Booking.transition(booking.id, paid ? ['paid', 'active'] : [booking.status], 'cancelled')
  if (!updated) return 'changed'
  if (paid) {
    for (const txn of await Transaction.getByBooking(booking.id)) await Transaction.updateStatus(txn.id, 'refunded')
  }

  const to = role => (link ? `/${role}/bookings/${booking.id}` : null)
  const refund = paid && booking.stripe_payment_id ? ` ৳${booking.total_price} is on its way back to your card.` : ''
  if (by === 'driver') {
    if (refund) await createNotification(booking.driver_id, 'payment_refunded', `You cancelled your booking at ${booking.spot_title}.${refund}`, to('driver'))
  } else {
    await createNotification(booking.driver_id, 'booking_cancelled',
      `${by === 'host' ? 'The host' : 'ParkShare'} cancelled your booking at ${booking.spot_title}.${refund}`, to('driver'))
  }
  if (by !== 'host') {
    await createNotification(booking.host_id, 'booking_cancelled',
      `${by === 'driver' ? booking.driver_name : 'ParkShare'} cancelled a booking for ${booking.spot_title}.`, to('host'))
  }
  return updated
}

// Deleting a space or account removes its bookings too, so nothing live may be left.
// Owners are asked to cancel first; for an admin the live bookings are cancelled and refunded here.
// Returns the reason it can't go ahead, or null.
async function clearLiveBookings(filter, byAdmin) {
  await transitionBookings()
  const { data: live, error } = await filter(supabase.from('v_bookings').select('*')).in('status', LIVE)
  if (error) throw error
  if (!live.length) return null
  if (live.some(b => b.status === 'active')) return 'A stay is in progress right now. Try again once it ends.'
  if (!byAdmin) return `Cancel or finish the ${live.length === 1 ? 'open booking' : `${live.length} open bookings`} first.`
  for (const booking of live) {
    if (await cancelBooking(booking, 'admin', { link: false }) === 'changed') return 'A booking just changed. Try again.'
  }
  return null
}

// ── TEST ────────────────────────────────────────────────────────────────────
app.get('/test', (req, res) => {
  res.json({
    status: 'ok',
    message: 'Backend is reachable',
    timestamp: new Date().toISOString(),
    port: process.env.PORT || 5000
  })
})




// ══════════════════════════════════════════════════════════════════════════
// AUTH
// ══════════════════════════════════════════════════════════════════════════
// POST /api/auth/register
app.post('/api/auth/register', registerLimiter, async (req, res) => {
  try {
    const { name, email, password, phone, role, nid, license_plate } = req.body
    if (!name || !email || !password) return res.status(400).json({ message: 'name, email, password required' })
    if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' })

    const safeRole = role === 'host' ? 'host' : 'driver'

    if (!nid) return res.status(400).json({ message: 'NID number is required' })
    if (safeRole === 'driver' && !license_plate) return res.status(400).json({ message: 'License plate is required for drivers' })

    const existing = await User.findByEmail(email)
    if (existing) return res.status(409).json({ message: 'Email already in use' })
    const passwordHash = await bcrypt.hash(password, 10)
    const user = await User.create({ name, email, passwordHash, phone, role: safeRole, nid: nid.trim(), license_plate: safeRole === 'driver' ? license_plate.trim().toUpperCase() : null, kyc_status: 'pending' })
    const token = sign(user)
    const { password_hash: _ph, ...safeUser } = user
    res.status(201).json({ token, user: safeUser })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/login
app.post('/api/auth/login', authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body
    const user = await User.findByEmail(email)
    if (!user || !user.password_hash) return res.status(401).json({ message: 'Invalid credentials' })
    const ok = await bcrypt.compare(password, user.password_hash)
    if (!ok) return res.status(401).json({ message: 'Invalid credentials' })
    const token = sign(user)
    const { password_hash: _ph, ...safeUser } = user
    res.json({ token, user: safeUser })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// GET /api/auth/me
app.get('/api/auth/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    const { password_hash, ...safe } = user
    res.json(safe)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/onboarded
app.post('/api/auth/onboarded', auth, async (req, res) => {
  try {
    const user = await User.markOnboarded(req.user.id)
    res.json({ onboarded: user.onboarded })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/auth/complete-kyc — for Google OAuth users submitting KYC details
app.post('/api/auth/complete-kyc', auth, async (req, res) => {
  try {
    const { role } = req.body
    const nid = (req.body.nid || '').trim()
    const license_plate = (req.body.license_plate || '').trim().toUpperCase()
    const safeRole = role === 'host' ? 'host' : 'driver'

    if (!nid) return res.status(400).json({ message: 'NID number is required' })
    if (safeRole === 'driver' && !license_plate) return res.status(400).json({ message: 'License plate is required for drivers' })

    const current = await User.findById(req.user.id)
    if (!current) return res.status(404).json({ message: 'User not found' })
    if (current.role === 'admin' || current.kyc_status === 'approved') {
      return res.status(400).json({ message: 'Your account is already approved' })
    }

    const updateData = { nid, kyc_status: 'pending', role: safeRole }
    if (safeRole === 'driver') updateData.license_plate = license_plate

    const { data: updated, error: updateErr } = await supabase
      .from('users').update(updateData).eq('id', req.user.id).select().single()
    if (updateErr) {
      console.error('KYC update error:', updateErr)
      return res.status(500).json({ message: 'Server error' })
    }

    const { password_hash, ...safeUser } = updated
    const newToken = sign(updated)
    res.json({ token: newToken, user: safeUser })
  } catch (err) {
    console.error('complete-kyc error:', err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Google OAuth
app.get('/api/auth/google', passport.authenticate('google', { scope: ['profile', 'email'], session: false }))

app.get('/api/auth/google/callback',
  passport.authenticate('google', { session: false, failureRedirect: `${process.env.CLIENT_URL}/login?error=oauth` }),
  (req, res) => {
    const token = sign(req.user)
    res.redirect(`${process.env.CLIENT_URL || 'http://localhost:5173'}/auth/callback?token=${token}&role=${req.user.role}`)
  }
)

// ══════════════════════════════════════════════════════════════════════════
// USERS
// ══════════════════════════════════════════════════════════════════════════
app.get('/api/users', auth, requireRole('admin'), async (req, res) => {
  try {
    const { role, search } = req.query
    const users = await User.getAll({ role, search })
    res.json(users)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/users/:id', auth, async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    const { password_hash, ...safe } = user
    if (req.user.id !== parseInt(req.params.id) && req.user.role !== 'admin') {
      const { id, name, avatar_url, bio, role, avg_rating, created_at } = safe
      return res.json({ id, name, avatar_url, bio, role, avg_rating, created_at })
    }
    res.json(safe)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.put('/api/users/:id', auth, async (req, res) => {
  try {
    if (req.user.id !== parseInt(req.params.id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' })
    }

    const { currentPassword, password, ...profileFields } = req.body

    if (password) {
      if (password.length < 8) return res.status(400).json({ message: 'Password must be at least 8 characters' })
      const existing = await User.findById(req.params.id)
      if (!existing) return res.status(404).json({ message: 'User not found' })
      if (existing.password_hash) {
        if (!currentPassword) return res.status(400).json({ message: 'Current password required' })
        const valid = await bcrypt.compare(currentPassword, existing.password_hash)
        if (!valid) return res.status(401).json({ message: 'Current password is incorrect' })
      }
      const newHash = await bcrypt.hash(password, 10)
      await supabase.from('users').update({ password_hash: newHash }).eq('id', req.params.id)
    }

    let updated = await User.findById(req.params.id)
    if (Object.keys(profileFields).length > 0) {
      updated = await User.update(req.params.id, profileFields) || updated
    }

    const { password_hash, ...safe } = updated
    res.json(safe)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.delete('/api/users/:id', auth, async (req, res) => {
  try {
    if (req.user.id !== parseInt(req.params.id) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' })
    }
    const target = await User.findById(req.params.id)
    if (!target) return res.status(404).json({ message: 'User not found' })
    if (target.role === 'admin') return res.status(403).json({ message: 'Admin accounts can’t be deleted here' })
    const blocked = await clearLiveBookings(
      q => q.or(`driver_id.eq.${target.id},host_id.eq.${target.id}`), req.user.role === 'admin')
    if (blocked) return res.status(409).json({ message: blocked })
    await User.delete(target.id)
    res.json({ message: 'Deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// ══════════════════════════════════════════════════════════════════════════
// SPOTS
// ══════════════════════════════════════════════════════════════════════════
app.get('/api/spots', async (req, res) => {
  try {
    const { lat, lng, maxPrice, minRating, vehicleSize, startTime, endTime } = req.query
    const spots = await Spot.search({
      lat:         lat         ? parseFloat(lat)         : null,
      lng:         lng         ? parseFloat(lng)         : null,
      maxPrice:    maxPrice    ? parseFloat(maxPrice)    : null,
      minRating:   minRating   ? parseFloat(minRating)   : null,
      vehicleSize: vehicleSize || null,
      startTime:   startTime   || null,
      endTime:     endTime     || null,
    })
    res.json(spots.map(publicSpot))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/spots/all', auth, requireRole('admin'), async (req, res) => {
  try {
    const spots = await Spot.getAll()
    res.json(spots)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/spots/host/:hostId', auth, async (req, res) => {
  try {
    const spots = await Spot.getByHost(req.params.hostId)
    res.json(spots.map(publicSpot))
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/spots/:id', async (req, res) => {
  try {
    const spot = await Spot.findById(req.params.id)
    if (!spot) return res.status(404).json({ message: 'Space not found' })
    res.json(publicSpot(spot))
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.post('/api/spots', auth, requireRole('host', 'admin'), requireApproved, async (req, res) => {
  try {
    const { title, description, address, latitude, longitude, hourlyPrice, vehicleSize, rules, availableFrom, availableTo } = req.body
    if (!title || !address || latitude == null || longitude == null || !hourlyPrice) {
      return res.status(400).json({ message: 'title, address, latitude, longitude, hourlyPrice required' })
    }
    if (isNaN(parseFloat(latitude)) || isNaN(parseFloat(longitude))) {
      return res.status(400).json({ message: 'latitude and longitude must be numbers' })
    }
    if (parseFloat(hourlyPrice) <= 0) return res.status(400).json({ message: 'hourlyPrice must be positive' })
    const spot = await Spot.create({
      hostId: req.user.id, title, description, address,
      latitude, longitude, hourlyPrice, vehicleSize, rules, availableFrom, availableTo,
    })
    res.status(201).json(spot)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

async function updateSpot(req, res) {
  try {
    const spot = await Spot.findById(req.params.id)
    if (!spot) return res.status(404).json({ message: 'Not found' })
    if (spot.host_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' })
    const { images, ...fields } = req.body
    if (fields.hourly_price !== undefined && !(parseFloat(fields.hourly_price) > 0)) {
      return res.status(400).json({ message: 'Enter a price above zero' })
    }
    // Photos can be removed or reordered here. New ones only arrive through the upload route.
    if (Array.isArray(images)) fields.images = images.filter(url => (spot.images || []).includes(url))
    const updated = await Spot.update(req.params.id, fields)
    res.json(updated || publicSpot(spot))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
}
app.put('/api/spots/:id', auth, requireRole('host', 'admin'), updateSpot)
app.patch('/api/spots/:id', auth, requireRole('host', 'admin'), updateSpot)

app.delete('/api/spots/:id', auth, requireRole('host', 'admin'), async (req, res) => {
  try {
    const spot = await Spot.findById(req.params.id)
    if (!spot) return res.status(404).json({ message: 'Not found' })
    if (spot.host_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' })
    }
    const blocked = await clearLiveBookings(q => q.eq('spot_id', spot.id), req.user.role === 'admin')
    if (blocked) return res.status(409).json({ message: blocked })
    await Spot.delete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// ══════════════════════════════════════════════════════════════════════════
// BOOKINGS
// ══════════════════════════════════════════════════════════════════════════

// GET /api/spots/:id/booked-slots?date=YYYY-MM-DD
app.get('/api/spots/:id/booked-slots', async (req, res) => {
  try {
    const { date } = req.query
    if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: 'date query param required (YYYY-MM-DD)' })
    }
    const dayStart = new Date(date + 'T00:00:00+06:00')
    const dayEnd   = new Date(dayStart.getTime() + 48 * 3600000) // opening hours can run past midnight
    const { data } = await supabase
      .from('bookings')
      .select('start_time, end_time')
      .eq('spot_id', req.params.id)
      .in('status', ['approved', 'paid', 'active'])
      .lt('start_time', dayEnd.toISOString())
      .gt('end_time', dayStart.toISOString())
    res.json((data || []).map(r => ({ start: r.start_time, end: r.end_time })))
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.post('/api/bookings', auth, requireRole('driver'), requireApproved, async (req, res) => {
  try {
    const { spotId, startTime, endTime } = req.body
    if (!spotId || !startTime || !endTime) return res.status(400).json({ message: 'spotId, startTime, endTime required' })
    const start = new Date(startTime), end = new Date(endTime)
    if (isNaN(start) || isNaN(end)) return res.status(400).json({ message: 'Invalid date format' })
    if (start >= end) return res.status(400).json({ message: 'endTime must be after startTime' })
    if (start < new Date()) return res.status(400).json({ message: 'startTime must be in the future' })
    const hours = (end - start) / 3600000
    if (hours < 1) return res.status(400).json({ message: 'Minimum booking is 1 hour' })
    if (hours > 720) return res.status(400).json({ message: 'Booking cannot exceed 30 days' })

    const startMinBDT = (start.getUTCHours() * 60 + start.getUTCMinutes() + 6 * 60) % (24 * 60)
    const endMinBDT   = (end.getUTCHours()   * 60 + end.getUTCMinutes()   + 6 * 60) % (24 * 60)
    if (startMinBDT % 15 !== 0 || endMinBDT % 15 !== 0) {
      return res.status(400).json({ message: 'Times must be on 15-minute boundaries' })
    }

    const spot = await Spot.findById(spotId)
    if (!spot) return res.status(404).json({ message: 'Space not found' })
    if (!spot.is_active) return res.status(409).json({ message: 'The host has paused this space' })
    if (VEHICLE_SIZES.indexOf(req.account.vehicle_size) > VEHICLE_SIZES.indexOf(spot.vehicle_size)) {
      return res.status(400).json({ message: `Your ${req.account.vehicle_size} is too large for this space` })
    }
    if (!fitsOpeningHours(spot, start, end)) {
      return res.status(400).json({ message: `This space is only open ${spot.available_from.slice(0,5)} – ${spot.available_to.slice(0,5)}` })
    }

    const conflict = await Booking.checkConflict(spotId, startTime, endTime)
    if (conflict) return res.status(409).json({ message: 'Time slot not available' })

    const totalPrice = parseFloat((hours * parseFloat(spot.hourly_price)).toFixed(2))
    const booking = await Booking.create({ spotId, driverId: req.user.id, startTime, endTime, totalPrice })
    await createNotification(spot.host_id, 'booking_request', `${req.account.name} wants to book ${spot.title}. Approve or decline the request.`, `/host/bookings/${booking.id}`)
    res.status(201).json(booking)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/bookings/driver/:driverId', auth, async (req, res) => {
  try {
    if (req.user.id !== parseInt(req.params.driverId) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' })
    }
    await transitionBookings()
    const bookings = await Booking.getByDriver(req.params.driverId)
    res.json(bookings.map(b => visibleBooking(b, req.user)))
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/bookings/host/:hostId', auth, async (req, res) => {
  try {
    if (req.user.id !== parseInt(req.params.hostId) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' })
    }
    await transitionBookings()
    const bookings = await Booking.getByHost(req.params.hostId)
    res.json(bookings.map(b => visibleBooking(b, req.user)))
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/bookings/:id', auth, async (req, res) => {
  try {
    await transitionBookings()
    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ message: 'Not found' })
    if (booking.driver_id !== req.user.id && booking.host_id !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' })
    }
    const has_my_review = await Review.existsForBooking(booking.id, req.user.id)
    res.json({ ...visibleBooking(booking, req.user), has_my_review })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/bookings/:id/approve — host only
app.post('/api/bookings/:id/approve', auth, requireRole('host'), requireApproved, async (req, res) => {
  try {
    await transitionBookings()
    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ message: 'Not found' })
    if (booking.host_id !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
    if (booking.status !== 'pending') return res.status(400).json({ message: 'Only pending bookings can be approved' })

    const conflict = await Booking.checkConflict(booking.spot_id, booking.start_time, booking.end_time, booking.id)
    if (conflict) return res.status(409).json({ message: 'Another booking already approved for this slot' })

    if (!await Booking.transition(booking.id, ['pending'], 'approved')) return res.status(409).json({ message: 'This request just changed. Refresh and try again.' })
    await createNotification(
      booking.driver_id, 'booking_approved',
      `Your booking at ${booking.spot_title} was approved. Pay before it starts to confirm it.`,
      `/driver/checkout/${booking.id}`
    )

    // Requests that overlap the approved one can no longer be accepted, so those drivers hear now.
    const { data: beaten } = await supabase.from('bookings')
      .update({ status: 'rejected' })
      .eq('spot_id', booking.spot_id).eq('status', 'pending')
      .lt('start_time', booking.end_time).gt('end_time', booking.start_time)
      .select('id, driver_id')
    for (const b of beaten || []) {
      await createNotification(b.driver_id, 'booking_rejected', `${booking.spot_title} was booked by someone else for that time.`, `/driver/bookings/${b.id}`)
    }
    res.json({ message: 'Booking approved' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// POST /api/bookings/:id/reject — host only
app.post('/api/bookings/:id/reject', auth, requireRole('host'), async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ message: 'Not found' })
    if (booking.host_id !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
    if (booking.status !== 'pending') return res.status(400).json({ message: 'Only pending bookings can be rejected' })

    if (!await Booking.transition(booking.id, ['pending'], 'rejected')) return res.status(409).json({ message: 'This request just changed. Refresh and try again.' })
    await createNotification(
      booking.driver_id, 'booking_rejected',
      `Your booking request at ${booking.spot_title} was declined by the host.`,
      `/driver/bookings/${booking.id}`
    )
    res.json({ message: 'Booking rejected' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.patch('/api/bookings/:id/cancel', auth, async (req, res) => {
  try {
    await transitionBookings()
    const booking = await Booking.findById(req.params.id)
    if (!booking) return res.status(404).json({ message: 'Not found' })
    const by = booking.driver_id === req.user.id ? 'driver'
      : booking.host_id === req.user.id ? 'host'
      : req.user.role === 'admin' ? 'admin' : null
    if (!by) return res.status(403).json({ message: 'Forbidden' })
    if (!['pending', 'approved', 'paid'].includes(booking.status)) return res.status(400).json({ message: 'This booking can’t be cancelled any more' })

    let result
    try {
      result = await cancelBooking(booking, by)
    } catch (err) {
      if (!err.type?.startsWith('Stripe')) throw err
      console.error('Stripe refund failed:', err.message)
      return res.status(502).json({ message: 'The refund didn’t go through, so the booking is still in place. Try again shortly.' })
    }
    if (result === 'changed') return res.status(409).json({ message: 'This booking just changed. Refresh and try again.' })
    res.json(result)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// ══════════════════════════════════════════════════════════════════════════
// REVIEWS
// ══════════════════════════════════════════════════════════════════════════
app.post('/api/reviews', auth, async (req, res) => {
  try {
    const { bookingId, rating, comment } = req.body
    if (!bookingId || rating == null) return res.status(400).json({ message: 'bookingId, rating required' })
    const r = parseInt(rating)
    if (isNaN(r) || r < 1 || r > 5) return res.status(400).json({ message: 'rating must be 1–5' })
    const booking = await Booking.findById(bookingId)
    if (!booking) return res.status(404).json({ message: 'Booking not found' })
    if (![booking.host_id, booking.driver_id].includes(req.user.id)) return res.status(403).json({ message: 'Forbidden' })
    if (booking.status !== 'completed') return res.status(400).json({ message: 'You can review this once the booking ends' })
    const revieweeId = req.user.id === booking.host_id ? booking.driver_id : booking.host_id
    const already = await Review.existsForBooking(bookingId, req.user.id)
    if (already) return res.status(409).json({ message: 'Review already submitted' })
    const review = await Review.create({ bookingId, reviewerId: req.user.id, revieweeId, rating: r, comment })
    const reviewLink = revieweeId === booking.host_id
      ? `/host/bookings/${bookingId}`
      : `/driver/bookings/${bookingId}`
    await createNotification(revieweeId, 'new_review', `You received a ${r}★ review.`, reviewLink)
    res.status(201).json(review)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/reviews/user/:userId', async (req, res) => {
  try {
    const reviews = await Review.getByUser(req.params.userId)
    res.json(reviews)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/reviews/spot/:spotId', async (req, res) => {
  try {
    const spot = await Spot.findById(req.params.spotId)
    if (!spot) return res.status(404).json({ message: 'Space not found' })
    res.json(await Review.getBySpot(spot.id, spot.host_id))
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.delete('/api/reviews/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    await Review.delete(req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/reviews', auth, requireRole('admin'), async (req, res) => {
  try {
    const reviews = await Review.getAll()
    res.json(reviews)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ══════════════════════════════════════════════════════════════════════════
// TRANSACTIONS
// ══════════════════════════════════════════════════════════════════════════
app.get('/api/transactions/host/:hostId', auth, async (req, res) => {
  try {
    if (req.user.id !== parseInt(req.params.hostId) && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Forbidden' })
    }
    const txns = await Transaction.getByHost(req.params.hostId)
    res.json(txns)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/transactions/:id', auth, async (req, res) => {
  try {
    const txn = await Transaction.findById(req.params.id)
    if (!txn) return res.status(404).json({ message: 'Not found' })
    if (req.user.role !== 'admin') {
      const { data: bk } = await supabase
        .from('bookings')
        .select('driver_id, spots(host_id)')
        .eq('id', txn.booking_id)
        .single()
      if (!bk || (req.user.id !== bk.spots?.host_id && req.user.id !== bk.driver_id)) {
        return res.status(403).json({ message: 'Forbidden' })
      }
    }
    res.json(txn)
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ══════════════════════════════════════════════════════════════════════════
// UPLOADS
// ══════════════════════════════════════════════════════════════════════════
const SERVER_URL = process.env.SERVER_URL || 'http://localhost:5000'

app.post('/api/upload/avatar', auth, (req, res, next) => { req.uploadDir = 'uploads/avatars'; next() },
  upload.single('avatar'), async (req, res) => {
    try {
      if (!req.file) return res.status(400).json({ message: 'Choose a photo first' })
      const existing = await User.findById(req.user.id)
      if (existing?.avatar_url?.startsWith(SERVER_URL)) {
        const oldFile = path.join(__dirname, 'uploads/avatars', path.basename(existing.avatar_url))
        fs.unlink(oldFile, () => {})
      }
      const url = `${SERVER_URL}/uploads/avatars/${req.file.filename}`
      await User.update(req.user.id, { avatar_url: url })
      res.json({ url })
    } catch (err) { res.status(500).json({ message: 'Upload failed' }) }
  }
)

// Checked before the upload runs, so a stranger's files never reach the disk.
async function ownsSpot(req, res, next) {
  try {
    const spot = await Spot.findById(req.params.id)
    if (!spot) return res.status(404).json({ message: 'Space not found' })
    if (spot.host_id !== req.user.id && req.user.role !== 'admin') return res.status(403).json({ message: 'Forbidden' })
    req.spot = spot
    req.uploadDir = 'uploads/spots'
    next()
  } catch (err) { res.status(500).json({ message: 'Server error' }) }
}

app.post('/api/spots/:id/images', auth, ownsSpot, upload.array('images', MAX_SPOT_IMAGES), async (req, res) => {
  try {
    const urls = (req.files || []).map(f => `${SERVER_URL}/uploads/spots/${f.filename}`)
    const images = [...(req.spot.images || []), ...urls].slice(0, MAX_SPOT_IMAGES)
    const data = await Spot.update(req.spot.id, { images })
    res.json({ images: data.images })
  } catch (err) { res.status(500).json({ message: 'Upload failed' }) }
})

// ══════════════════════════════════════════════════════════════════════════
// NOTIFICATIONS
// ══════════════════════════════════════════════════════════════════════════
app.get('/api/notifications', auth, async (req, res) => {
  try {
    const { data } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', req.user.id)
      .order('created_at', { ascending: false })
      .limit(50)
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.patch('/api/notifications/:id/read', auth, async (req, res) => {
  try {
    await supabase.from('notifications').update({ is_read: true }).eq('id', req.params.id).eq('user_id', req.user.id)
    res.json({ message: 'Marked read' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.patch('/api/notifications/read-all', auth, async (req, res) => {
  try {
    await supabase.from('notifications').update({ is_read: true }).eq('user_id', req.user.id)
    res.json({ message: 'All marked read' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.delete('/api/notifications/:id', auth, async (req, res) => {
  try {
    await supabase.from('notifications').delete().eq('id', req.params.id).eq('user_id', req.user.id)
    res.json({ message: 'Deleted' })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ══════════════════════════════════════════════════════════════════════════
// PAYMENTS (Stripe)
// ══════════════════════════════════════════════════════════════════════════
const paisa = booking => Math.round(parseFloat(booking.total_price) * 100)

app.post('/api/payments/create-intent', auth, async (req, res) => {
  try {
    await transitionBookings()
    const booking = await Booking.findById(req.body.bookingId)
    if (!booking) return res.status(404).json({ message: 'Booking not found' })
    if (booking.driver_id !== req.user.id) return res.status(403).json({ message: 'Forbidden' })
    if (booking.status !== 'approved') {
      return res.status(409).json({
        message: booking.status === 'pending' ? 'The host hasn’t approved this booking yet'
          : ['paid', 'active', 'completed'].includes(booking.status) ? 'This booking is already paid'
          : 'This booking is no longer available',
      })
    }

    const amount = paisa(booking)
    // The key gives every retry or second tab the same payment, so one booking can't be charged twice.
    const intent = await stripe.paymentIntents.create({
      amount,
      currency:             'bdt',
      payment_method_types: ['card'],
      metadata:             { bookingId: String(booking.id) },
    }, { idempotencyKey: `booking-${booking.id}-${Date.parse(booking.created_at)}-${amount}` })
    res.json({ clientSecret: intent.client_secret })
  } catch (err) {
    console.error(err)
    if (err.code === 'amount_too_small') return res.status(400).json({ message: 'This total is below the minimum a card can pay. Book a longer stay.' })
    res.status(500).json({ message: 'Couldn’t start the payment. Try again.' })
  }
})

app.post('/api/payments/confirm', auth, async (req, res) => {
  try {
    const { bookingId, stripePaymentId } = req.body
    const booking = await Booking.findById(bookingId)
    if (!booking) return res.status(404).json({ message: 'Not found' })
    if (booking.driver_id !== req.user.id) return res.status(403).json({ message: 'Forbidden' })

    const intent = await stripe.paymentIntents.retrieve(stripePaymentId)
    if (intent.metadata?.bookingId !== String(booking.id) || intent.amount !== paisa(booking) || intent.currency !== 'bdt') {
      return res.status(400).json({ message: 'This payment doesn’t match the booking' })
    }
    if (intent.status !== 'succeeded') {
      await createNotification(booking.driver_id, 'payment_failed', `Payment failed for ${booking.spot_title}. Try again.`, `/driver/checkout/${booking.id}`)
      return res.status(400).json({ message: 'Payment not completed' })
    }

    if (await settlePayment(booking, intent) === 'refunded') {
      return res.status(409).json({ message: 'This booking is no longer available, so we refunded your payment.', refunded: true })
    }
    res.json({ message: 'Payment confirmed' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Records a successful charge against its booking. The browser and the Stripe webhook both call this,
// sometimes at the same moment, so only whoever writes the transaction sends the notifications.
// Returns 'paid', or 'refunded' when the booking can no longer be honoured.
async function settlePayment(booking, intent) {
  if (await Transaction.getByStripeId(intent.id)) return 'paid'

  if (!await Booking.transition(booking.id, ['approved'], 'paid', intent.id)) {
    const now = await Booking.findById(booking.id)
    const ours = now.stripe_payment_id === intent.id
    if (ours && now.status === 'cancelled') return 'refunded' // cancelling already refunded it
    if (!ours) {
      // It was cancelled or expired while the card was being charged.
      try {
        await stripe.refunds.create({ payment_intent: intent.id })
        await createNotification(booking.driver_id, 'payment_refunded', `${booking.spot_title} was no longer available, so we refunded your ৳${booking.total_price}.`, `/driver/bookings/${booking.id}`)
      } catch (err) {
        if (err.code !== 'charge_already_refunded') throw err
      }
      return 'refunded'
    }
  }

  try {
    await Transaction.create({ bookingId: booking.id, amount: booking.total_price, stripeId: intent.id })
  } catch (err) {
    if (err.code === '23505') return 'paid' // the other caller got there first
    throw err
  }
  await createNotification(booking.host_id, 'new_booking', `${booking.driver_name} paid ৳${booking.total_price} for ${booking.spot_title}. The booking is confirmed.`, `/host/bookings/${booking.id}`)
  await createNotification(booking.driver_id, 'payment_confirmed', `Payment confirmed for ${booking.spot_title}`, `/driver/bookings/${booking.id}`)
  return 'paid'
}

// Finishes a payment when the driver's browser never came back to confirm it.
async function stripeWebhook(req, res) {
  let event
  try {
    event = stripe.webhooks.constructEvent(req.body, req.headers['stripe-signature'], process.env.STRIPE_WEBHOOK_SECRET)
  } catch (err) {
    console.error('Stripe webhook rejected:', err.message)
    return res.status(400).json({ message: 'Invalid signature' })
  }
  if (event.type !== 'payment_intent.succeeded') return res.json({ received: true })

  try {
    const intent = event.data.object
    const booking = intent.metadata?.bookingId && await Booking.findById(intent.metadata.bookingId)
    // Anything that doesn't match is left alone: another environment may share these Stripe keys.
    if (booking && intent.amount === paisa(booking) && intent.currency === 'bdt') await settlePayment(booking, intent)
    else console.warn(`Stripe webhook: no matching booking for payment ${intent.id}`)
    res.json({ received: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' }) // Stripe retries
  }
}

// ══════════════════════════════════════════════════════════════════════════
// KYC REQUESTS (admin)
// ══════════════════════════════════════════════════════════════════════════
app.get('/api/admin/kyc-requests', auth, requireRole('admin'), async (req, res) => {
  try {
    const { data: pending } = await supabase
      .from('users')
      .select('id, name, email, role, nid, license_plate, created_at')
      .eq('kyc_status', 'pending')
      .not('nid', 'is', null) // Google sign-ups wait here until they send an ID
      .order('created_at', { ascending: true })

    if (!pending?.length) return res.json([])

    const upper = v => (v || '').toUpperCase()
    const { data: listed } = await supabase.from('v_kyc_whitelist').select('type, value, linked_nid')
      .in('value', pending.flatMap(u => [upper(u.nid), upper(u.license_plate)]).filter(Boolean))
    const onList = (type, value) => (listed || []).find(e => e.type === type && e.value === upper(value))

    const enriched = await Promise.all(pending.map(async (u) => {
      let nid_conflict = null, plate_conflict = null

      if (u.nid) {
        const { data } = await supabase.from('users').select('id, name')
          .eq('nid', u.nid).eq('kyc_status', 'approved').neq('id', u.id).limit(1)
        if (data?.length) nid_conflict = data[0].name
      }
      if (u.license_plate) {
        const { data } = await supabase.from('users').select('id, name')
          .eq('license_plate', u.license_plate).eq('kyc_status', 'approved').neq('id', u.id).limit(1)
        if (data?.length) plate_conflict = data[0].name
      }

      const plate = onList('license_plate', u.license_plate)
      return {
        ...u, nid_conflict, plate_conflict,
        nid_listed: !!onList('nid', u.nid),
        plate_listed: !!plate && (!plate.linked_nid || plate.linked_nid === upper(u.nid)),
      }
    }))

    res.json(enriched)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.post('/api/admin/kyc-requests/:id/approve', auth, requireRole('admin'), async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    if (user.kyc_status !== 'pending') return res.status(400).json({ message: 'No pending KYC for this user' })

    if (user.nid) {
      const { data: conflict } = await supabase.from('users').select('name')
        .eq('nid', user.nid).eq('kyc_status', 'approved').neq('id', user.id).limit(1)
      if (conflict?.length) {
        return res.status(409).json({ message: `NID already approved under "${conflict[0].name}". Reject this request first.` })
      }
    }

    if (user.license_plate) {
      const { data: conflict } = await supabase.from('users').select('name')
        .eq('license_plate', user.license_plate).eq('kyc_status', 'approved').neq('id', user.id).limit(1)
      if (conflict?.length) {
        return res.status(409).json({ message: `Licence plate already approved under "${conflict[0].name}". Reject this request first.` })
      }
    }

    const { error } = await supabase.from('users').update({ kyc_status: 'approved' }).eq('id', user.id)
    if (error?.code === '23505') return res.status(409).json({ message: 'Another approved account already uses these details' })
    if (error) throw error
    await createNotification(user.id, 'kyc_approved',
      'Your ID is approved. Welcome to ParkShare!',
      `/${user.role}/dashboard`)
    res.json({ message: 'KYC approved' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.post('/api/admin/kyc-requests/:id/reject', auth, requireRole('admin'), async (req, res) => {
  try {
    const { reason } = req.body
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    if (user.kyc_status !== 'pending') return res.status(400).json({ message: 'No pending request for this user' })

    await supabase.from('users').update({ kyc_status: 'rejected' }).eq('id', user.id)
    await createNotification(user.id, 'kyc_rejected',
      reason ? `Your ID wasn’t approved: ${reason}` : 'Your ID wasn’t approved. Correct your details and send them again.',
      '/kyc-complete')
    res.json({ message: 'KYC rejected' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

app.post('/api/admin/kyc-requests/:id/request-resubmit', auth, requireRole('admin'), async (req, res) => {
  try {
    const { reason } = req.body
    const user = await User.findById(req.params.id)
    if (!user) return res.status(404).json({ message: 'User not found' })
    if (!['pending', 'resubmit_requested'].includes(user.kyc_status)) {
      return res.status(400).json({ message: 'Can only request resubmit for pending or previously requested submissions' })
    }

    await supabase.from('users').update({ kyc_status: 'resubmit_requested' }).eq('id', user.id)
    await createNotification(user.id, 'kyc_resubmit_requested',
      reason ? `Update your ID details: ${reason}` : 'Check your ID details and send them again.',
      '/kyc-pending')
    res.json({ message: 'Resubmit requested' })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// ══════════════════════════════════════════════════════════════════════════
// ADMIN
// ══════════════════════════════════════════════════════════════════════════
app.get('/api/admin/stats', auth, requireRole('admin'), async (req, res) => {
  try {
    const [
      { count: totalUsers },
      { count: totalSpots },
      { count: activeSpots },
      { count: totalBookings },
      { count: pendingBookings },
      { count: completedBookings },
      { data: revenueData },
    ] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('spots').select('*', { count: 'exact', head: true }),
      supabase.from('spots').select('*', { count: 'exact', head: true }).eq('is_active', true),
      supabase.from('bookings').select('*', { count: 'exact', head: true }),
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'pending'),
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.rpc('get_total_revenue'),
    ])
    res.json({
      total_users:        totalUsers        || 0,
      total_spots:        totalSpots        || 0,
      active_spots:       activeSpots       || 0,
      total_bookings:     totalBookings     || 0,
      pending_bookings:   pendingBookings   || 0,
      completed_bookings: completedBookings || 0,
      total_revenue:      parseFloat(revenueData) || 0,
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

app.get('/api/admin/bookings', auth, requireRole('admin'), async (req, res) => {
  try {
    await transitionBookings()
    const { status, limit = 100, offset = 0 } = req.query
    let query = supabase
      .from('v_bookings')
      .select('*')
      .order('created_at', { ascending: false })
      .range(parseInt(offset), parseInt(offset) + parseInt(limit) - 1)
    if (status) query = query.eq('status', status)
    const { data } = await query
    res.json(data || [])
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

// ══════════════════════════════════════════════════════════════════════════
// KYC WHITELIST (admin only)
// ══════════════════════════════════════════════════════════════════════════
app.get('/api/admin/kyc', auth, requireRole('admin'), async (req, res) => {
  try {
    const { data } = await supabase
      .from('v_kyc_whitelist')
      .select('*')
      .order('created_at', { ascending: false })
    res.json(data || [])
  } catch (err) { res.status(500).json({ message: 'Server error' }) }
})

app.post('/api/admin/kyc', auth, requireRole('admin'), async (req, res) => {
  try {
    const { type, value, note, linkedNid } = req.body
    if (!type || !value) return res.status(400).json({ message: 'type and value required' })
    if (!['nid', 'license_plate'].includes(type)) return res.status(400).json({ message: 'type must be nid or license_plate' })

    let nidId = null
    if (type === 'license_plate' && linkedNid) {
      const { data: nidRow } = await supabase
        .from('kyc_whitelist')
        .select('id')
        .eq('type', 'nid')
        .ilike('value', linkedNid.trim())
        .maybeSingle()
      if (!nidRow) return res.status(400).json({ message: `NID "${linkedNid}" not found in whitelist` })
      nidId = nidRow.id
    }

    const { data, error } = await supabase
      .from('kyc_whitelist')
      .insert({ type, value: value.trim().toUpperCase(), note: note || null, added_by: req.user.id, nid_id: nidId })
      .select()
      .single()
    if (error?.code === '23505') return res.status(409).json({ message: 'This value already exists in the whitelist' })
    if (error) throw error
    res.status(201).json(data)
  } catch (err) { res.status(500).json({ message: 'Server error' }) }
})

app.delete('/api/admin/kyc/:id', auth, requireRole('admin'), async (req, res) => {
  try {
    await supabase.from('kyc_whitelist').delete().eq('id', req.params.id)
    res.json({ message: 'Deleted' })
  } catch (err) { res.status(500).json({ message: 'Server error' }) }
})

// Upload problems (too large, wrong type) reach the client as a readable message.
app.use((err, req, res, next) => {
  if (res.headersSent) return next(err)
  if (err.code === 'LIMIT_FILE_SIZE') return res.status(400).json({ message: 'Each photo must be under 5 MB' })
  if (err instanceof multer.MulterError || err.message?.startsWith('Use a JPG')) return res.status(400).json({ message: err.message })
  console.error(err)
  res.status(500).json({ message: 'Server error' })
})

// ══════════════════════════════════════════════════════════════════════════
const PORT = process.env.PORT || 5000
app.listen(PORT, () => console.log(`ParkShare API running on port ${PORT}`))
