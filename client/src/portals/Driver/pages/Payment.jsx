import { useState } from 'react'
import { Navigate, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { loadStripe } from '@stripe/stripe-js'
import { CardElement, Elements, useElements, useStripe } from '@stripe/react-stripe-js'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { errorText, range, taka } from '../../../utils/format.js'
import Page, { Details, Notice, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import { FormError } from '../../../components/UI/Field.jsx'

const KEY = import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY || 'pk_test_placeholder'
const stripePromise = loadStripe(KEY)

const CARD_OPTIONS = {
  hidePostalCode: true,
  style: {
    base: { fontSize: '16px', fontFamily: 'DM Sans, sans-serif', color: '#0E0E0C', '::placeholder': { color: '#605D54' } },
    invalid: { color: '#A32824' },
  },
}

// Remembers a successful charge until the booking is confirmed, so a dropped connection
// or a reload finishes the booking instead of asking for the card again.
const chargeKey = bookingId => `charged-${bookingId}`

function PayForm({ bookingId, total }) {
  const stripe = useStripe()
  const elements = useElements()
  const navigate = useNavigate()
  const [charged, setCharged] = useState(() => sessionStorage.getItem(chargeKey(bookingId)))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function charge() {
    const { data } = await axios.post(`${API}/payments/create-intent`, { bookingId })
    const result = await stripe.confirmCardPayment(data.clientSecret, {
      payment_method: { card: elements.getElement(CardElement) },
    })
    // If this booking was already charged in another tab, Stripe returns that payment with the error.
    const intent = result.paymentIntent || result.error?.payment_intent
    if (intent?.status !== 'succeeded') {
      setError(result.error?.message || 'The payment wasn’t completed. You haven’t been charged.')
      return null
    }
    sessionStorage.setItem(chargeKey(bookingId), intent.id)
    setCharged(intent.id)
    return intent.id
  }

  async function handlePay(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    let paymentId = charged
    try {
      paymentId = paymentId || await charge()
      if (!paymentId) return
      await axios.post(`${API}/payments/confirm`, { bookingId, stripePaymentId: paymentId })
      sessionStorage.removeItem(chargeKey(bookingId))
      navigate(`/driver/checkout/${bookingId}/success`, { replace: true })
    } catch (err) {
      const { status, data } = err.response || {}
      if (data?.refunded) {
        sessionStorage.removeItem(chargeKey(bookingId))
        navigate(`/driver/checkout/${bookingId}/failed`, { replace: true, state: { message: data.message } })
      } else if (!paymentId) {
        setError(errorText(err, 'Couldn’t start the payment. You haven’t been charged.'))
      } else if (status === 400) {
        // The saved payment doesn't belong to this booking, so start again with a card.
        sessionStorage.removeItem(chargeKey(bookingId))
        setCharged(null)
        setError(data.message)
      } else {
        setError('Couldn’t reach ParkShare. Check your connection, then choose Finish booking.')
      }
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={handlePay}>
      {charged ? (
        <Notice tone="warning" title="Payment received, booking not confirmed yet">
          Your card was charged, but the booking isn’t finished. Finish it below. You won’t be charged again.
        </Notice>
      ) : (
        <div className="mb-5">
          <div className="mb-1.5 text-sm font-semibold">Card details</div>
          <div className="px-4 py-[15px] bg-white border border-ink/50 rounded-control"><CardElement options={CARD_OPTIONS} /></div>
          {KEY.startsWith('pk_test') && (
            <p className="mt-1.5 text-sm text-muted">Test mode: use <span className="font-mono">4242 4242 4242 4242</span>, any future date and any CVC.</p>
          )}
        </div>
      )}
      <FormError>{error}</FormError>
      <Button type="submit" fullWidth disabled={busy || !stripe}>
        {busy ? 'Working…' : charged ? 'Finish booking' : `Pay ${total}`}
      </Button>
    </form>
  )
}

export default function Payment() {
  const { bookingId } = useParams()
  const { data: booking, loading, error, reload } = useApi(`/bookings/${bookingId}`)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this booking" onRetry={reload} />
  // The review page explains why a booking can't be paid.
  if (booking.status !== 'approved' && !sessionStorage.getItem(chargeKey(bookingId))) {
    return <Navigate to={`/driver/checkout/${bookingId}`} replace />
  }

  const total = taka(booking.total_price)
  return (
    <Page title="Pay" back={[`/driver/checkout/${bookingId}`, 'Review']} width="narrow">
      <Panel>
        <Details rows={[['Space', booking.spot_title], ['Time', range(booking.start_time, booking.end_time), true]]} total={['Total', total]} />
      </Panel>
      <Elements stripe={stripePromise}><PayForm bookingId={bookingId} total={total} /></Elements>
    </Page>
  )
}
