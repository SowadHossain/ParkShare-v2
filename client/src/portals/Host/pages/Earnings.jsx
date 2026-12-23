import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { date, hostShare, taka } from '../../../utils/format.js'
import Page from '../../../components/UI/Page.jsx'
import Tabs from '../../../components/UI/Tabs.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'
import Stat from '../../../components/UI/Stat.jsx'
import StatusBadge from '../../../components/UI/StatusBadge.jsx'

const TABS = [['all', 'All'], ['paid', 'Paid'], ['refunded', 'Refunded']]

export default function Earnings() {
  const { user } = useAuth()
  const [tab, setTab] = useState('all')
  const { data: txns, loading, error, reload } = useApi(`/transactions/host/${user.id}`)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="your earnings" onRetry={reload} />

  const inTab = id => (id === 'all' ? txns : txns.filter(t => t.status === id))
  const share = finished => txns
    .filter(t => t.status === 'paid' && (new Date(t.end_time) <= Date.now()) === finished)
    .reduce((sum, t) => sum + hostShare(t.amount), 0)

  return (
    <Page title="Earnings" intro="Amounts are your share, after the 15% ParkShare fee.">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8">
        <Stat dark label="From finished stays" value={taka(share(true))} />
        <Stat label="From stays still to come" value={taka(share(false))} note="Refunded if a booking is cancelled" />
      </div>
      <Tabs tabs={TABS.map(([id, label]) => ({ id, label, count: inTab(id).length }))} active={tab} onChange={setTab} />
      {inTab(tab).length === 0
        ? <EmptyState icon="৳" title="No payments here" message="Payments appear once a driver pays for a booking." />
        : (
          <ul className="mt-5 bg-white border border-ink/20 rounded-panel overflow-hidden">
            {inTab(tab).map(t => (
              <li key={t.id} className="border-t border-ink/10 first:border-t-0">
                <Link to={`/host/earnings/${t.id}`} className="flex flex-wrap items-center justify-between gap-x-4 gap-y-2 p-4 hover:bg-paper2/50">
                  <span className="min-w-0">
                    <span className="block font-semibold break-words">{t.spot_title}</span>
                    <span className="block text-sm text-muted">{t.driver_name}, {date(t.created_at)}</span>
                  </span>
                  <span className="flex items-center gap-3">
                    <StatusBadge status={t.status} />
                    <span className={`font-mono font-bold ${t.status === 'refunded' ? 'line-through text-muted' : ''}`}>{taka(hostShare(t.amount))}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
    </Page>
  )
}
