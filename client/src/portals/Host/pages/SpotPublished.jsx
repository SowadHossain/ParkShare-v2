import { useLocation } from 'react-router-dom'
import { Notice, Outcome } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'

export default function SpotPublished() {
  const { state } = useLocation()
  return (
    <Outcome title="Your space is live" message="We’ll notify you when a driver asks to book it.">
      {state?.photosFailed && <Notice tone="danger" title="Your photos didn’t upload">Add them again from Edit space.</Notice>}
      <Button fullWidth to={state?.photosFailed ? `/host/spots/${state.id}/edit` : '/host/spots'}>
        {state?.photosFailed ? 'Add photos' : 'View my spaces'}
      </Button>
      <Button fullWidth variant="secondary" to="/host/dashboard">Go to home</Button>
    </Outcome>
  )
}
