import { Navigate, useParams } from 'react-router-dom'
import useApi from '../../../utils/useApi.js'
import { range, taka } from '../../../utils/format.js'
import { Details, Outcome, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'

export default function PaymentSuccess() {
  const { bookingId } = useParams()
  const { data: booking, loading, error, reload } = useApi(`/bookings/${bookingId}`)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this booking" onRetry={reload} />
  // Never claim success for a booking the server doesn't list as paid.
  if (!['paid', 'active', 'completed'].includes(booking.status)) return <Navigate to={`/driver/bookings/${bookingId}`} replace />

  return (
    <Outcome title="Your space is confirmed" message="Directions and the host’s contact details are on the booking.">
      <Panel>
        <Details rows={[
          ['Space', booking.spot_title],
          ['Address', booking.spot_address],
          ['Time', range(booking.start_time, booking.end_time), true],
        ]} total={['Paid', taka(booking.total_price)]} />
      </Panel>
      <Button fullWidth to={`/driver/bookings/${bookingId}`}>View booking</Button>
      <Button fullWidth variant="secondary" to="/driver/dashboard">Go to home</Button>
    </Outcome>
  )
}
