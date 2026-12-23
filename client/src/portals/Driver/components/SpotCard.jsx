import { Link } from 'react-router-dom'

function distance(m) {
  if (m == null) return null
  return m < 1000 ? `${Math.round(m)} m` : `${(m / 1000).toFixed(1)} km`
}

export default function SpotCard({ spot, highlighted = false, compact = false, onHighlight }) {
  const dist = distance(spot.distance_m)
  const rating = parseFloat(spot.avg_rating || 0)

  return (
    <Link to={`/driver/spots/${spot.id}`}
      data-spot={spot.id}
      onMouseEnter={onHighlight}
      onFocus={onHighlight}
      className={`flex gap-3 p-3 rounded-panel border transition-colors ${
        highlighted ? 'border-ink bg-lime/30' : 'border-black/10 bg-white hover:border-ink/50'
      }`}>
      <div className={`flex-shrink-0 overflow-hidden rounded-control bg-paper2 flex items-center justify-center ${compact ? 'w-16 h-16' : 'w-20 h-20'}`}>
        {spot.images?.[0]
          ? <img src={spot.images[0]} alt="" className="w-full h-full object-cover" />
          : <img src="/logo-mark.svg" alt="" className="w-7 opacity-30" />
        }
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-start justify-between gap-2">
          <div className={`text-sm font-semibold leading-5 ${compact ? 'truncate' : 'line-clamp-2'}`}>{spot.title}</div>
          <div className="flex-shrink-0 font-mono font-bold leading-5">
            ৳{parseFloat(spot.hourly_price).toFixed(0)}<span className="text-xs font-normal text-muted">/hr</span>
          </div>
        </div>
        <div className="text-xs text-muted mt-1 truncate">{spot.address}</div>
        <div className="flex flex-wrap gap-x-3 mt-1.5 text-xs text-muted">
          {dist && <span className="font-mono text-ink">{dist}</span>}
          <span>{rating ? `★ ${rating.toFixed(1)}` : 'No reviews yet'}</span>
          {!compact && spot.vehicle_size && (
            <span>Fits {spot.vehicle_size === 'suv' ? 'an SUV' : `a ${spot.vehicle_size}`}</span>
          )}
        </div>
      </div>
    </Link>
  )
}
