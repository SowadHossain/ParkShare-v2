import { useParams } from 'react-router-dom'
import useApi from '../../../utils/useApi.js'
import { dateTime, taka } from '../../../utils/format.js'
import Page, { Details, Notice, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'

export default function CheckoutReview() {
  const { bookingId } = useParams()
  const { data: booking, loading, error, reload } = useApi(`/bookings/${bookingId}`)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this booking" onRetry={reload} />

  const details = `/driver/bookings/${bookingId}`
  if (booking.status !== 'approved') {
    const pending = booking.status === 'pending'
    return (
      <Page title={pending ? 'Waiting for the host' : 'There’s nothing to pay here'} back={['/driver/bookings', 'Bookings']} width="narrow">
        <Notice tone={pending ? 'warning' : 'neutral'} title={pending ? 'You can pay once the host approves' : 'Open the booking to see where it stands'}
          action={<Button fullWidth to={details}>View booking</Button>} />
      </Page>
    )
  }

  const hours = Number(((new Date(booking.end_time) - new Date(booking.start_time)) / 3600000).toFixed(2))
  const total = taka(booking.total_price)

  return (
    <Page title="Review and pay" back={[details, 'Booking']} width="narrow">
      <Panel title={booking.spot_title}>
        <p className="mb-2 text-sm text-muted">{booking.spot_address}</p>
        <Details rows={[
          ['From', dateTime(booking.start_time), true],
          ['To', dateTime(booking.end_time), true],
          ['Duration', `${hours} ${hours === 1 ? 'hour' : 'hours'}`],
          ['Host', booking.host_name],
        ]} total={['Total', total]} />
      </Panel>
      <Button fullWidth to={`/driver/checkout/${bookingId}/pay`}>Pay {total}</Button>
    </Page>
  )
}
