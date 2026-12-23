import { useAuth } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { HOST_SHARE, taka } from '../../../utils/format.js'
import Page, { Notice } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import GreetingBanner from '../../../components/UI/GreetingBanner.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import Stat from '../../../components/UI/Stat.jsx'

export default function AdminDashboard() {
  const { user } = useAuth()
  const { data: stats, loading, error, reload } = useApi('/admin/stats')
  const { data: requests } = useApi('/admin/kyc-requests')

  return (
    <>
      <GreetingBanner user={user} />
      <Page title="Dashboard" width="wide">
        {loading ? <Loader />
          : error ? <LoadError status={error} what="the numbers" onRetry={reload} />
          : (
            <>
              {requests?.length > 0 && (
                <Notice tone="warning" title={`${requests.length} ${requests.length === 1 ? 'person is' : 'people are'} waiting for an ID check`}
                  action={<Button to="/admin/kyc-requests">Review IDs</Button>}>
                  They can’t book or host until you answer.
                </Notice>
              )}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                <div className="col-span-2">
                  <Stat dark label="Paid by drivers" value={taka(stats.total_revenue)}
                    note={`ParkShare’s 15%: ${taka(stats.total_revenue * (1 - HOST_SHARE))}. Refunds excluded.`} />
                </div>
                <Stat label="Accounts" value={stats.total_users} />
                <Stat label="Spaces" value={stats.total_spots} note={`${stats.active_spots} taking bookings`} />
                <Stat label="All bookings" value={stats.total_bookings} />
                <Stat label="Awaiting a host" value={stats.pending_bookings} />
                <Stat label="Completed" value={stats.completed_bookings} />
              </div>
            </>
          )}
      </Page>
    </>
  )
}
