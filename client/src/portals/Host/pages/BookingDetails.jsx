import { useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { dateTime, errorText, hostShare, taka } from '../../../utils/format.js'
import { RequestActions } from '../components/RequestCard.jsx'
import Page, { Details, Notice, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import ConfirmDialog from '../../../components/UI/ConfirmDialog.jsx'
import StatusBadge from '../../../components/UI/StatusBadge.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'

export default function HostBookingDetails() {
  const { id } = useParams()
  const { data: booking, loading, error, reload } = useApi(`/bookings/${id}`)
  const [confirming, setConfirming] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [problem, setProblem] = useState('')

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this booking" onRetry={reload} />

  const { status } = booking
  const paid = ['paid', 'active', 'completed'].includes(status)
  const over = ['cancelled', 'rejected'].includes(status)

  async function handleCancel() {
    setCancelling(true)
    setProblem('')
    try {
      await axios.patch(`${API}/bookings/${id}/cancel`)
      setConfirming(false)
      reload()
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t cancel the booking.'))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <Page title={booking.driver_name} intro={booking.spot_title} back={['/host/bookings', 'Bookings']} width="narrow">
      <div className="mb-5"><StatusBadge status={status} /></div>

      {status === 'pending' && (
        <Panel title="Answer this request">
          <p className="mb-4 text-sm text-muted leading-relaxed">It expires if you haven’t answered by {dateTime(booking.start_time)}.</p>
          <RequestActions booking={booking} onDone={reload} />
        </Panel>
      )}
      {status === 'approved' && (
        <Notice tone="warning" title="Waiting for payment">The booking is only confirmed once the driver pays. We’ll notify you.</Notice>
      )}
      {status === 'completed' && (booking.has_my_review
        ? <Notice tone="success" title="You reviewed this driver" />
        : <Notice title="How was this driver?" action={<Button fullWidth to={`/host/bookings/${id}/review`}>Write a review</Button>} />
      )}

      <Panel>
        <Details rows={[
          ['From', dateTime(booking.start_time), true],
          ['To', dateTime(booking.end_time), true],
          booking.driver_phone && ['Driver’s phone', <a href={`tel:${booking.driver_phone}`} className="font-mono underline underline-offset-4">{booking.driver_phone}</a>],
          booking.driver_email && ['Driver’s email', booking.driver_email],
          ['Driver’s total', taka(booking.total_price), true],
          ['ParkShare fee (15%)', taka(booking.total_price - hostShare(booking.total_price)), true],
        ]} total={[paid ? 'Your share' : over ? 'Would have earned' : 'You’d earn', taka(hostShare(booking.total_price))]} />
      </Panel>

      {['approved', 'paid'].includes(status) && (
        <Button fullWidth variant="secondary" onClick={() => { setProblem(''); setConfirming(true) }}>Cancel booking</Button>
      )}
      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} onConfirm={handleCancel}
        title="Cancel this booking?"
        message={status === 'paid'
          ? `${booking.driver_name} gets the full ${taka(booking.total_price)} back and you won’t be paid for it. You can’t undo this.`
          : `${booking.driver_name} will be told. They haven’t paid yet. You can’t undo this.`}
        confirmLabel={cancelling ? 'Cancelling…' : 'Cancel booking'} danger busy={cancelling} error={problem} />
    </Page>
  )
}
