const supabase = require('../config/supabase')

const SIZES = ['sedan', 'suv', 'van', 'truck'] // smallest first

function metresBetween(lat1, lng1, lat2, lng2) {
  const rad = d => (d * Math.PI) / 180
  const a = Math.sin(rad(lat2 - lat1) / 2) ** 2
    + Math.cos(rad(lat1)) * Math.cos(rad(lat2)) * Math.sin(rad(lng2 - lng1) / 2) ** 2
  return 2 * 6371000 * Math.asin(Math.sqrt(a))
}

const Spot = {
  async findById(id) {
    const { data, error } = await supabase.from('v_spots').select('*').eq('id', id).maybeSingle()
    if (error) throw error
    return data
  },

  async create({ hostId, title, description, address, latitude, longitude, hourlyPrice, vehicleSize, rules, availableFrom, availableTo }) {
    const { data, error } = await supabase.from('spots').insert({
      host_id: hostId,
      title,
      description,
      address,
      latitude,
      longitude,
      hourly_price: hourlyPrice,
      vehicle_size: vehicleSize || 'sedan',
      rules,
      available_from: availableFrom || null,
      available_to: availableTo || null,
    }).select().single()
    if (error) throw error
    return data
  },

  async update(id, fields) {
    const allowed = ['title', 'description', 'address', 'latitude', 'longitude', 'hourly_price', 'vehicle_size', 'rules', 'available_from', 'available_to', 'is_active', 'images']
    const updateObj = {}
    for (const [key, val] of Object.entries(fields)) {
      const col = key.replace(/([A-Z])/g, '_$1').toLowerCase()
      if (allowed.includes(col)) updateObj[col] = val
    }
    if (!Object.keys(updateObj).length) return null
    const { data, error } = await supabase.from('spots').update(updateObj).eq('id', id).select().single()
    if (error) throw error
    return data
  },

  async delete(id) {
    const { error } = await supabase.from('spots').delete().eq('id', id)
    if (error) throw error
  },

  async getByHost(hostId) {
    const { data, error } = await supabase
      .from('v_spots')
      .select('*')
      .eq('host_id', hostId)
      .order('created_at', { ascending: false })
    if (error) throw error
    return data || []
  },

  async search({ lat, lng, maxPrice, minRating, vehicleSize, startTime, endTime, radius = 5 } = {}) {
    const { data, error } = await supabase.rpc('search_spots', {
      p_lat:          lat          || null,
      p_lng:          lng          || null,
      p_max_price:    maxPrice     || null,
      p_min_rating:   minRating    || null,
      p_vehicle_size: null, // the SQL only matches the exact size, so fit is checked below
      p_start_time:   startTime    || null,
      p_end_time:     endTime      || null,
      p_radius:       radius,
    })
    if (error) throw error
    const fits = (data || []).filter(s => !vehicleSize || SIZES.indexOf(s.vehicle_size) >= SIZES.indexOf(vehicleSize))
    if (lat == null || lng == null) return fits
    return fits
      .map(s => ({ ...s, distance_m: Math.round(metresBetween(lat, lng, parseFloat(s.latitude), parseFloat(s.longitude))) }))
      .sort((a, b) => a.distance_m - b.distance_m)
  },

  async getAll({ limit = 200, offset = 0 } = {}) {
    const { data, error } = await supabase
      .from('v_spots')
      .select('*')
      .order('created_at', { ascending: false })
      .range(offset, offset + limit - 1)
    if (error) throw error
    return data || []
  },
}

module.exports = Spot
