import { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import useApi from '../../../utils/useApi.js'
import { date, range, taka } from '../../../utils/format.js'
import DeleteDialog, { DELETE_USER } from '../components/DeleteDialog.jsx'
import KycBadge from '../components/KycBadge.jsx'
import List, { Row } from '../components/List.jsx'
import Avatar from '../../Account/Avatar.jsx'
import Page, { Details, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import StatusBadge from '../../../components/UI/StatusBadge.jsx'

export default function AdminUserDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: user, loading, error, reload } = useApi(`/users/${id}`)
  // Hosts have bookings on their spaces rather than bookings of their own.
  const { data: bookings } = useApi(user && user.role !== 'admin' ? `/bookings/${user.role}/${id}` : null)
  const [deleting, setDeleting] = useState(false)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this user" onRetry={reload} />
  const member = user.role !== 'admin'

  return (
    <Page title={user.name} intro={user.email} back={['/admin/users', 'Users']}>
      <Panel>
        <div className="flex items-center gap-4 mb-3">
          <Avatar user={user} />
          {member && <KycBadge status={user.kyc_status} />}
        </div>
        <Details rows={[
          ['Account', <span className="capitalize">{user.role}</span>],
          ['Phone', user.phone || 'Not added'],
          member && ['National ID', user.nid || 'Not provided', true],
          user.role === 'driver' && ['Licence plate', user.license_plate || 'Not provided', true],
          ['Signs in with', user.google_id ? 'Google' : 'Email and password'],
          ['Joined', date(user.created_at)],
        ]} />
      </Panel>

      {bookings && (
        <section className="mb-8">
          <h2 className="mb-3 text-xl font-bold">Recent bookings</h2>
          {bookings.length === 0 ? <p className="text-muted">No bookings yet.</p> : (
            <List>
              {bookings.slice(0, 5).map(b => (
                <Row key={b.id} actions={<StatusBadge status={b.status} />}>
                  <div className="font-semibold break-words">{b.spot_title}</div>
                  <div className="font-mono text-sm text-muted">{range(b.start_time, b.end_time)}, {taka(b.total_price)}</div>
                </Row>
              ))}
            </List>
          )}
        </section>
      )}

      {member && <Button variant="danger" onClick={() => setDeleting(true)}>Delete user</Button>}
      {deleting && (
        <DeleteDialog path={`/users/${id}`} title={`Delete ${user.name}?`} message={DELETE_USER}
          onClose={() => setDeleting(false)} onDeleted={() => navigate('/admin/users', { replace: true })} />
      )}
    </Page>
  )
}
