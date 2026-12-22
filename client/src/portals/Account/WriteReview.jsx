import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth, API } from '../../context/AuthContext.jsx'
import useApi from '../../utils/useApi.js'
import { errorText, range } from '../../utils/format.js'
import Page, { Notice } from '../../components/UI/Page.jsx'
import Button from '../../components/UI/Button.jsx'
import Loader from '../../components/UI/Loader.jsx'
import LoadError from '../../components/UI/LoadError.jsx'
import StarRating from '../../components/UI/StarRating.jsx'
import { FormError, TextArea } from '../../components/UI/Field.jsx'

// Drivers review the host and space; hosts review the driver.
export default function WriteReview() {
  const { id } = useParams()
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data: booking, loading, error, reload } = useApi(`/bookings/${id}`)
  const [rating, setRating] = useState(0)
  const [comment, setComment] = useState('')
  const [sending, setSending] = useState(false)
  const [problem, setProblem] = useState('')

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this booking" onRetry={reload} />

  const isDriver = user.role === 'driver'
  const details = `/${user.role}/bookings/${id}`
  const about = isDriver ? booking.spot_title : booking.driver_name

  async function handleSubmit(e) {
    e.preventDefault()
    if (!rating) { setProblem('Choose a star rating first.'); return }
    setSending(true)
    setProblem('')
    try {
      await axios.post(`${API}/reviews`, { bookingId: booking.id, rating, comment })
      navigate(isDriver ? `${details}/review/done` : details, { replace: true })
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t send your review.'))
      setSending(false)
    }
  }

  return (
    <Page title="Write a review" intro={`${about}, ${range(booking.start_time, booking.end_time)}`} back={[details, 'Booking']} width="narrow">
      {booking.has_my_review ? <Notice tone="success" title="You’ve already reviewed this booking" />
        : booking.status !== 'completed' ? <Notice title="You can review this once the booking ends" />
        : (
          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div>
              <div className="mb-1.5 text-sm font-semibold">Your rating</div>
              <StarRating value={rating} onChange={setRating} size="lg" />
            </div>
            <TextArea label="Comment (optional)" value={comment} onChange={e => setComment(e.target.value)} maxLength={1000}
              hint={isDriver ? 'Was it easy to find, and did your car fit?' : 'Did they arrive on time and respect your rules?'} />
            <div>
              <FormError>{problem}</FormError>
              <Button type="submit" disabled={sending} fullWidth>{sending ? 'Sending…' : 'Send review'}</Button>
            </div>
          </form>
        )}
    </Page>
  )
}
