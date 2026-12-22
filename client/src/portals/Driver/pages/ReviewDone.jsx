import { Outcome } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'

export default function ReviewDone() {
  return (
    <Outcome title="Thanks for your review" message="Drivers will see it when they look at this space.">
      <Button fullWidth to="/driver/search">Find parking</Button>
      <Button fullWidth variant="secondary" to="/driver/bookings">View bookings</Button>
    </Outcome>
  )
}
