import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import useApi from '../../../utils/useApi.js'
import DeleteDialog, { DELETE_USER } from '../components/DeleteDialog.jsx'
import KycBadge from '../components/KycBadge.jsx'
import List, { deleteButton, Row, viewLink } from '../components/List.jsx'
import Page from '../../../components/UI/Page.jsx'
import Tabs from '../../../components/UI/Tabs.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'
import Field from '../../../components/UI/Field.jsx'

const ROLES = [{ id: '', label: 'All' }, { id: 'driver', label: 'Drivers' }, { id: 'host', label: 'Hosts' }, { id: 'admin', label: 'Admins' }]

export default function ModerationUsers() {
  const [search, setSearch] = useState('')
  const [term, setTerm] = useState('') // search text once typing pauses
  const [role, setRole] = useState('')
  const [target, setTarget] = useState(null)

  useEffect(() => {
    const wait = setTimeout(() => setTerm(search.trim()), 300)
    return () => clearTimeout(wait)
  }, [search])

  const { data: users, setData, loading, error, reload } = useApi(`/users?${new URLSearchParams({ role, search: term })}`)

  return (
    <Page title="Users" width="wide">
      <div className="mb-5 flex flex-col gap-4">
        <div className="max-w-md"><Field label="Search by name or email" type="search" value={search} onChange={e => setSearch(e.target.value)} /></div>
        <Tabs tabs={ROLES} active={role} onChange={setRole} />
      </div>
      {loading ? <Loader />
        : error ? <LoadError status={error} what="users" onRetry={reload} />
        : users.length === 0 ? <EmptyState title="No one matches" message="Try another name, email or account type." />
        : (
          <List>
            {users.map(u => (
              <Row key={u.id} actions={(
                <>
                  <Link to={`/admin/users/${u.id}`} aria-label={`View ${u.name}`} className={viewLink}>View</Link>
                  {u.role !== 'admin' && (
                    <button type="button" onClick={() => setTarget(u)} aria-label={`Delete ${u.name}`} className={deleteButton}>Delete</button>
                  )}
                </>
              )}>
                <div className="font-semibold break-words">{u.name}</div>
                <div className="text-sm text-muted break-words">{u.email}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-2 text-sm">
                  <span className="capitalize">{u.role}</span>
                  {u.role !== 'admin' && <KycBadge status={u.kyc_status} />}
                </div>
              </Row>
            ))}
          </List>
        )}
      {target && (
        <DeleteDialog path={`/users/${target.id}`} title={`Delete ${target.name}?`} message={DELETE_USER} onClose={() => setTarget(null)}
          onDeleted={() => { setData(list => list.filter(u => u.id !== target.id)); setTarget(null) }} />
      )}
    </Page>
  )
}
