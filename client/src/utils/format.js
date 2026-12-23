const TZ = { timeZone: 'Asia/Dhaka' }
const show = (value, options) => new Date(value).toLocaleString('en-GB', { ...TZ, ...options })

export const taka = n => `৳${(parseFloat(n) || 0).toFixed(2)}`
export const rate = n => `৳${(parseFloat(n) || 0).toFixed(0)}/hr`

export const date = v => show(v, { day: 'numeric', month: 'short', year: 'numeric' })
export const time = v => show(v, { hour: 'numeric', minute: '2-digit', hour12: true })
export const dateTime = v => `${date(v)}, ${time(v)}`
// Repeats the date only when a stay ends on another day.
export const range = (start, end) =>
  `${dateTime(start)} – ${date(start) === date(end) ? time(end) : dateTime(end)}`

// YYYY-MM-DD in Dhaka: safe to compare, sort and pass to a date input.
export const dayKey = v => new Date(v).toLocaleDateString('en-CA', TZ)

export const openHours = s =>
  s.available_from && s.available_to ? `${s.available_from.slice(0, 5)} – ${s.available_to.slice(0, 5)}` : 'Any time'

export const HOST_SHARE = 0.85 // hosts keep 85% after the 15% ParkShare fee
export const hostShare = n => (parseFloat(n) || 0) * HOST_SHARE

export const SIZES = [['sedan', 'Sedan'], ['suv', 'SUV'], ['van', 'Van'], ['truck', 'Truck']]
export const sizeLabel = v => SIZES.find(([id]) => id === v)?.[1] || 'Not set'

export const errorText = (err, fallback) => err.response?.data?.message || `${fallback} Check your connection and try again.`

const rank = size => SIZES.findIndex(([id]) => id === size) // smallest first; -1 when not set
export const tooLarge = (user, spot) => rank(user.vehicle_size) > rank(spot.vehicle_size)
