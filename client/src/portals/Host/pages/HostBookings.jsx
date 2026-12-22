import { useState } from 'react'
import { useAuth } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import BookingRow from '../components/BookingRow.jsx'
import RequestCard from '../components/RequestCard.jsx'
import Page from '../../../components/UI/Page.jsx'
import Tabs from '../../../components/UI/Tabs.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'

// Every status belongs to exactly one tab.
const TABS = [
  { id: 'requests', label: 'Requests', statuses: ['pending'], empty: ['No requests to answer', 'We’ll notify you when a driver asks to book.'] },
  { id: 'upcoming', label: 'Upcoming', statuses: ['active', 'paid', 'approved'], empty: ['Nothing coming up', 'Approved and paid bookings appear here.'] },
  { id: 'past', label: 'Past', statuses: ['completed'], empty: ['No past bookings'] },
  { id: 'ended', label: 'Cancelled', statuses: ['cancelled', 'rejected'], empty: ['No cancelled bookings'] },
]

export default function HostBookings() {
  const { user } = useAuth()
  const [tab, setTab] = useState('requests')
  const { data, loading, error, reload } = useApi(`/bookings/host/${user.id}`)

  const inTab = t => (data || []).filter(b => t.statuses.includes(b.status))
  const current = TABS.find(t => t.id === tab)
  const direction = ['requests', 'upcoming'].includes(tab) ? 1 : -1 // soonest first, then latest first for history
  const list = inTab(current).sort((a, b) => direction * (new Date(a.start_time) - new Date(b.start_time)))

  return (
    <Page title="Bookings">
      {loading ? <Loader />
        : error ? <LoadError status={error} what="your bookings" onRetry={reload} />
        : (
          <>
            <Tabs tabs={TABS.map(t => ({ ...t, count: inTab(t).length }))} active={tab} onChange={setTab} />
            <div className="mt-5 flex flex-col gap-3">
              {list.length === 0 && <EmptyState title={current.empty[0]} message={current.empty[1]} />}
              {list.map(b => (tab === 'requests'
                ? <RequestCard key={b.id} booking={b} onDone={reload} />
                : <BookingRow key={b.id} booking={b} />))}
            </div>
          </>
        )}
    </Page>
  )
}
