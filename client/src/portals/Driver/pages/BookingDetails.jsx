import { useParams } from 'react-router-dom'
import useApi from '../../../utils/useApi.js'
import { dateTime, taka } from '../../../utils/format.js'
import CountdownTimer from '../components/CountdownTimer.jsx'
import Page, { Details, Notice, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import StatusBadge from '../../../components/UI/StatusBadge.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'

export default function BookingDetails() {
  const { id } = useParams()
  const { data: booking, loading, error, reload } = useApi(`/bookings/${id}`)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this booking" onRetry={reload} />

  const { status } = booking
  const paid = ['paid', 'active', 'completed'].includes(status)
  const directions = `https://www.google.com/maps/dir/?api=1&destination=${booking.latitude},${booking.longitude}`

  return (
    <Page title={booking.spot_title} intro={booking.spot_address} back={['/driver/bookings', 'Bookings']} width="narrow">
      <div className="mb-5"><StatusBadge status={status} /></div>

      {status === 'active' && <CountdownTimer endTime={booking.end_time} onEnd={reload} />}
      {status === 'pending' && (
        <Notice tone="warning" title="Waiting for the host">We’ll notify you when they answer. You haven’t been charged.</Notice>
      )}
      {status === 'approved' && (
        <Notice tone="warning" title="Approved. Pay to confirm it"
          action={<Button fullWidth to={`/driver/checkout/${id}`}>Pay {taka(booking.total_price)}</Button>}>
          The space is held for you until {dateTime(booking.start_time)}.
        </Notice>
      )}
      {status === 'rejected' && (
        <Notice tone="danger" title="This request was declined"
          action={<Button fullWidth to="/driver/search">Find another space</Button>}>
          You haven’t been charged.
        </Notice>
      )}
      {['paid', 'active'].includes(status) && (
        <div className="mb-5"><Button fullWidth href={directions} target="_blank" rel="noreferrer">Get directions</Button></div>
      )}
      {status === 'completed' && (booking.has_my_review
        ? <Notice tone="success" title="You reviewed this booking" />
        : <Notice title="How was the space?" action={<Button fullWidth to={`/driver/bookings/${id}/review`}>Write a review</Button>}>Your review helps other drivers.</Notice>
      )}

      <Panel>
        <Details rows={[
          ['From', dateTime(booking.start_time), true],
          ['To', dateTime(booking.end_time), true],
          ['Host', booking.host_name],
          booking.host_phone && ['Host’s phone', <a href={`tel:${booking.host_phone}`} className="font-mono underline underline-offset-4">{booking.host_phone}</a>],
          ['Booking number', `#${id}`, true],
        ]} total={[paid ? 'Paid' : 'Total', taka(booking.total_price)]} />
      </Panel>

      {['pending', 'approved', 'paid'].includes(status) && (
        <Button fullWidth variant="secondary" to={`/driver/bookings/${id}/cancel`}>
          {status === 'pending' ? 'Cancel request' : 'Cancel booking'}
        </Button>
      )}
    </Page>
  )
}
