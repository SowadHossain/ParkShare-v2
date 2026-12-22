import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { errorText, range, taka } from '../../../utils/format.js'
import Page, { Details, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import { FormError } from '../../../components/UI/Field.jsx'

export default function CancelBooking() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: booking, loading, error, reload } = useApi(`/bookings/${id}`)
  const [cancelling, setCancelling] = useState(false)
  const [problem, setProblem] = useState('')

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this booking" onRetry={reload} />
  const details = `/driver/bookings/${id}`
  if (!['pending', 'approved', 'paid'].includes(booking.status)) return <Navigate to={details} replace />

  const refund = booking.status === 'paid' ? taka(booking.total_price) : null

  async function handleCancel() {
    setCancelling(true)
    setProblem('')
    try {
      await axios.patch(`${API}/bookings/${id}/cancel`)
      navigate(`${details}/cancel/done`, { replace: true, state: { refund } })
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t cancel the booking.'))
      setCancelling(false)
    }
  }

  return (
    <Page title="Cancel this booking?" back={[details, 'Booking']} width="narrow">
      <Panel>
        <Details rows={[
          ['Space', booking.spot_title],
          ['Time', range(booking.start_time, booking.end_time), true],
        ]} total={['You get back', refund || taka(0)]} />
      </Panel>
      <p className="mb-6 text-muted leading-relaxed">
        {refund
          ? 'We refund the full amount to the card you paid with. Banks usually take 5 to 10 business days.'
          : 'You haven’t paid for this booking, so there’s nothing to refund.'}
        {' '}You can’t undo this.
      </p>
      <FormError>{problem}</FormError>
      <div className="flex flex-col gap-3">
        <Button fullWidth variant="danger" disabled={cancelling} onClick={handleCancel}>{cancelling ? 'Cancelling…' : 'Cancel booking'}</Button>
        <Button fullWidth variant="secondary" to={details}>Keep booking</Button>
      </div>
    </Page>
  )
}
