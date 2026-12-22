import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { dayKey, hostShare, taka } from '../../../utils/format.js'
import BookingRow from '../components/BookingRow.jsx'
import RequestCard from '../components/RequestCard.jsx'
import Page from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import GreetingBanner from '../../../components/UI/GreetingBanner.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import Stat from '../../../components/UI/Stat.jsx'

export default function HostDashboard() {
  const { user } = useAuth()
  const { data: bookings, loading, error, reload } = useApi(`/bookings/host/${user.id}`)
  const { data: txns } = useApi(`/transactions/host/${user.id}`)

  const today = dayKey(Date.now())
  const byStart = (a, b) => new Date(a.start_time) - new Date(b.start_time)
  const list = bookings || []
  const requests = list.filter(b => b.status === 'pending').sort(byStart)
  const confirmed = list.filter(b => ['paid', 'active'].includes(b.status)).sort(byStart)
  // Includes stays that began earlier and are still running today.
  const todays = confirmed.filter(b => dayKey(b.start_time) <= today && dayKey(b.end_time) >= today)

  const month = today.slice(0, 7)
  const earned = (txns || [])
    .filter(t => t.status === 'paid' && dayKey(t.created_at).startsWith(month))
    .reduce((sum, t) => sum + hostShare(t.amount), 0)

  return (
    <>
      <GreetingBanner user={user} />
      <Page title="Home" action={<Button variant={requests.length ? 'secondary' : 'primary'} to="/host/spots/new/location">List a space</Button>}>
        {loading ? <Loader />
          : error ? <LoadError status={error} what="your bookings" onRetry={reload} />
          : (
            <>
              {requests.length > 0 && (
                <section className="mb-8">
                  <h2 className="mb-3 text-xl font-bold">Requests to answer</h2>
                  <div className="flex flex-col gap-3">{requests.map(b => <RequestCard key={b.id} booking={b} onDone={reload} />)}</div>
                </section>
              )}
              <div className="grid grid-cols-2 gap-3 mb-8">
                <div className="col-span-2">
                  <Stat dark label="Paid this month, your share" value={txns ? taka(earned) : '…'} note="After the 15% ParkShare fee" />
                </div>
                <Stat label="Parked now" value={confirmed.filter(b => b.status === 'active').length} />
                <Stat label="Coming up" value={confirmed.filter(b => b.status === 'paid').length} />
              </div>
              <section>
                <div className="flex items-center justify-between gap-4 mb-3">
                  <h2 className="text-xl font-bold">Today</h2>
                  <Link to="/host/bookings" className="min-h-[44px] inline-flex items-center text-sm font-semibold underline underline-offset-4">All bookings</Link>
                </div>
                {todays.length
                  ? <div className="flex flex-col gap-3">{todays.map(b => <BookingRow key={b.id} booking={b} />)}</div>
                  : <p className="text-muted">No one is booked in today.</p>}
              </section>
            </>
          )}
      </Page>
    </>
  )
}
