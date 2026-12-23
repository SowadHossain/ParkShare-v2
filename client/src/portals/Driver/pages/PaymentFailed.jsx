import { useLocation, useParams } from 'react-router-dom'
import { Outcome } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'

export default function PaymentFailed() {
  const { bookingId } = useParams()
  const { state } = useLocation()
  return (
    <Outcome tone="danger" title="This booking isn’t confirmed" message={state?.message || 'Open the booking to see whether you can still pay for it.'}>
      <Button fullWidth to={`/driver/bookings/${bookingId}`}>View booking</Button>
      <Button fullWidth variant="secondary" to="/driver/search">Find another space</Button>
    </Outcome>
  )
}
