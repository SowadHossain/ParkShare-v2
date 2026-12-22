import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import BookingCard from '../components/BookingCard.jsx'
import Page, { Notice } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import GreetingBanner from '../../../components/UI/GreetingBanner.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'

function Section({ title, bookings, link }) {
  if (!bookings.length) return null
  return (
    <section className="mb-8">
      <div className="flex items-center justify-between gap-4 mb-3">
        <h2 className="text-xl font-bold">{title}</h2>
        {link && <Link to="/driver/bookings" className="min-h-[44px] inline-flex items-center text-sm font-semibold underline underline-offset-4">See all</Link>}
      </div>
      <div className="flex flex-col gap-3">{bookings.map(b => <BookingCard key={b.id} booking={b} />)}</div>
    </section>
  )
}

export default function DriverDashboard() {
  const { user } = useAuth()
  const { data: bookings, loading, error, reload } = useApi(`/bookings/driver/${user.id}`)

  const pick = (...statuses) => (bookings || [])
    .filter(b => statuses.includes(b.status))
    .sort((a, b) => new Date(a.start_time) - new Date(b.start_time))
  const active = pick('active')
  const unpaid = pick('approved')

  return (
    <>
      <GreetingBanner user={user} />
      <Page title={active.length ? 'You’re parked' : 'Home'}
        action={<Button to="/driver/search" variant={unpaid.length ? 'secondary' : 'primary'}>Find parking</Button>}>
        {loading ? <Loader />
          : error ? <LoadError status={error} what="your bookings" onRetry={reload} />
          : (
            <>
              <Section title="Parked now" bookings={active} />
              {unpaid.map(b => (
                <Notice key={b.id} tone="warning" title={`Pay to confirm ${b.spot_title}`}
                  action={<Button to={`/driver/checkout/${b.id}`}>Review and pay</Button>}>
                  The host approved your request. It’s released if you haven’t paid before it starts.
                </Notice>
              ))}
              <Section title="Coming up" bookings={pick('paid')} />
              <Section title="Waiting for a host" bookings={pick('pending')} />
              {!user.vehicle_size && (
                <Notice title="Add your vehicle"
                  action={<Button variant="secondary" to="/driver/profile/edit">Add vehicle</Button>}>
                  Search can then show only the spaces it fits.
                </Notice>
              )}
              <Section title="Recent" link bookings={pick('completed', 'cancelled', 'rejected').reverse().slice(0, 3)} />
              {!bookings.length && <p className="text-muted">You haven’t booked a space yet.</p>}
            </>
          )}
      </Page>
    </>
  )
}
