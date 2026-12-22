import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import BookingCard from '../components/BookingCard.jsx'
import Page from '../../../components/UI/Page.jsx'
import Tabs from '../../../components/UI/Tabs.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'

// Every status belongs to exactly one tab, so no booking can go missing from this page.
const TABS = [
  { id: 'open', label: 'Open', statuses: ['active', 'approved', 'paid', 'pending'], empty: 'No open bookings' },
  { id: 'past', label: 'Past', statuses: ['completed'], empty: 'No past bookings' },
  { id: 'ended', label: 'Cancelled', statuses: ['cancelled', 'rejected'], empty: 'No cancelled bookings' },
]

export default function BookingHistory() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('open')
  const { data, loading, error, reload } = useApi(`/bookings/driver/${user.id}`)

  const inTab = t => (data || []).filter(b => t.statuses.includes(b.status))
  const current = TABS.find(t => t.id === tab)
  const direction = tab === 'open' ? 1 : -1 // soonest first for open bookings, latest first for the rest
  const list = inTab(current).sort((a, b) => direction * (new Date(a.start_time) - new Date(b.start_time)))

  return (
    <Page title="Bookings">
      {loading ? <Loader />
        : error ? <LoadError status={error} what="your bookings" onRetry={reload} />
        : (
          <>
            <Tabs tabs={TABS.map(t => ({ ...t, count: inTab(t).length }))} active={tab} onChange={setTab} />
            <div className="mt-5 flex flex-col gap-3">
              {list.length
                ? list.map(b => <BookingCard key={b.id} booking={b} />)
                : <EmptyState title={current.empty} action="Find parking" onAction={() => navigate('/driver/search')} />}
            </div>
          </>
        )}
    </Page>
  )
}
