import { useLocation } from 'react-router-dom'
import { Outcome } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'

export default function CancellationDone() {
  const { state } = useLocation()
  return (
    <Outcome title="Booking cancelled" message={state?.refund ? `${state.refund} is on its way back to your card.` : 'The host has been told.'}>
      <Button fullWidth to="/driver/search">Find another space</Button>
      <Button fullWidth variant="secondary" to="/driver/bookings">View bookings</Button>
    </Outcome>
  )
}
