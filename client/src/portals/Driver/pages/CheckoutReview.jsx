import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import StatusBadge from '../../../components/UI/StatusBadge.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'
import Button from '../../../components/UI/Button.jsx'

export default function CheckoutReview() {
  const { bookingId } = useParams()
  const navigate = useNavigate()
  const [booking, setBooking] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(false)

  useEffect(() => {
    axios.get(`${API}/bookings/${bookingId}`)
      .then(r => setBooking(r.data))
      .catch(err => setError(err.response?.status !== 404))
      .finally(() => setLoading(false))
  }, [bookingId])

  if (loading) return <Loader />
  if (error) return <EmptyState icon="!" title="Couldn’t load this booking" message="Check your connection and try again." action="Try again" onAction={() => window.location.reload()} />
  if (!booking) return <div className="p-10 text-center text-muted">Booking not found.</div>
  if (booking.status !== 'approved') return (
    <div className="max-w-md mx-auto px-6 py-16 text-center">
      <StatusBadge status={booking.status} />
      <h1 className="text-2xl font-bold mt-4 mb-3">
        {booking.status === 'pending' ? 'Waiting for the host' : 'There’s nothing to pay here'}
      </h1>
      <p className="text-muted mb-6">
        {booking.status === 'pending'
          ? 'You can pay once the host approves your request.'
          : 'Open the booking to see where it stands.'}
      </p>
      <Button onClick={() => navigate(`/driver/bookings/${bookingId}`)}>View booking</Button>
    </div>
  )

  const start = new Date(booking.start_time)
  const end = new Date(booking.end_time)
  const hours = Number(((end - start) / 3600000).toFixed(2))
  const total = `৳${parseFloat(booking.total_price).toFixed(2)}`
  const fmt = d => d.toLocaleString('en-BD', { timeZone: 'Asia/Dhaka', dateStyle: 'medium', timeStyle: 'short' })

  return (
    <div className="max-w-md mx-auto px-4 py-8 md:py-10">
      <h1 className="text-[32px] leading-9 font-bold tracking-tight mb-6">Review and pay</h1>

      <div className="bg-white border border-black/10 rounded-panel p-5 mb-4">
        <div className="flex flex-col items-start gap-3 mb-4">
          <div>
            <div className="text-xl font-bold leading-6">{booking.spot_title}</div>
            <div className="text-sm text-muted mt-1">{booking.spot_address}</div>
          </div>
          <StatusBadge status={booking.status} />
        </div>
        <div className="text-sm">
          <div className="flex justify-between gap-4 py-3 border-t border-black/10">
            <span className="text-muted">From</span>
            <span className="font-mono text-right">{fmt(start)}</span>
          </div>
          <div className="flex justify-between gap-4 py-3 border-t border-black/10">
            <span className="text-muted">To</span>
            <span className="font-mono text-right">{fmt(end)}</span>
          </div>
          <div className="flex justify-between gap-4 py-3 border-t border-black/10">
            <span className="text-muted">Duration</span>
            <span className="font-medium">{hours} {hours === 1 ? 'hour' : 'hours'}</span>
          </div>
          <div className="flex justify-between gap-4 py-3 border-t border-black/10">
            <span className="text-muted">Host</span>
            <span className="font-medium">{booking.host_name}</span>
          </div>
        </div>
        <div className="pt-4 border-t border-ink flex justify-between items-baseline font-bold">
          <span>Total</span>
          <span className="font-mono text-xl">{total}</span>
        </div>
      </div>

      <p className="p-4 bg-paper2 rounded-panel text-sm mb-6 leading-relaxed">
        <strong>Test mode.</strong> Use card <span className="font-mono">4242 4242 4242 4242</span> with any future date and any CVC.
      </p>

      <Button fullWidth onClick={() => navigate(`/driver/checkout/${bookingId}/pay`)}>Pay {total}</Button>
      <Link to="/driver/bookings" className="mt-2 min-h-[44px] flex items-center justify-center text-sm font-medium text-muted hover:text-ink">
        Back to my bookings
      </Link>
    </div>
  )
}
