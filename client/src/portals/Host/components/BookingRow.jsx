import { Link } from 'react-router-dom'
import StatusBadge from '../../../components/UI/StatusBadge.jsx'
import { hostShare, range, taka } from '../../../utils/format.js'

export default function BookingRow({ booking }) {
  return (
    <Link to={`/host/bookings/${booking.id}`} className="block p-4 bg-white border border-ink/20 rounded-panel hover:border-ink transition-colors">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="font-semibold break-words">{booking.driver_name}</div>
          <div className="text-sm text-muted break-words">{booking.spot_title}</div>
        </div>
        <StatusBadge status={booking.status} />
      </div>
      <div className="mt-3 pt-3 border-t border-ink/10 flex flex-wrap justify-between gap-x-4 gap-y-1 font-mono text-sm">
        <span>{range(booking.start_time, booking.end_time)}</span>
        <span className="font-bold">{taka(hostShare(booking.total_price))}</span>
      </div>
    </Link>
  )
}
