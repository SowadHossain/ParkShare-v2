import { useState } from 'react'
import { Link } from 'react-router-dom'
import useApi from '../../../utils/useApi.js'
import { rate } from '../../../utils/format.js'
import DeleteDialog, { DELETE_SPACE } from '../components/DeleteDialog.jsx'
import List, { deleteButton, Row, viewLink } from '../components/List.jsx'
import Page from '../../../components/UI/Page.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'
import SpaceStatus from '../../../components/UI/SpaceStatus.jsx'
import Field from '../../../components/UI/Field.jsx'

export default function ModerationSpots() {
  // The admin endpoint, not the public search: that one hides paused spaces.
  const { data: spots, setData, loading, error, reload } = useApi('/spots/all')
  const [search, setSearch] = useState('')
  const [target, setTarget] = useState(null)

  const term = search.trim().toLowerCase()
  const shown = (spots || []).filter(s => [s.title, s.address, s.host_name].some(v => v?.toLowerCase().includes(term)))

  return (
    <Page title="Spaces" width="wide">
      <div className="mb-5 max-w-md"><Field label="Search by title, address or host" type="search" value={search} onChange={e => setSearch(e.target.value)} /></div>
      {loading ? <Loader />
        : error ? <LoadError status={error} what="spaces" onRetry={reload} />
        : shown.length === 0 ? <EmptyState title={term ? 'No spaces match' : 'No spaces yet'} message={term ? 'Try another title, address or host.' : 'Spaces appear here once hosts publish them.'} />
        : (
          <List>
            {shown.map(s => (
              <Row key={s.id} actions={(
                <>
                  <Link to={`/admin/spots/${s.id}`} aria-label={`View ${s.title}`} className={viewLink}>View</Link>
                  <button type="button" onClick={() => setTarget(s)} aria-label={`Delete ${s.title}`} className={deleteButton}>Delete</button>
                </>
              )}>
                <div className="font-semibold break-words">{s.title}</div>
                <div className="text-sm text-muted break-words">{s.address}</div>
                <div className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                  <SpaceStatus active={s.is_active} />
                  <span>{s.host_name}</span>
                  <span className="font-mono">{rate(s.hourly_price)}</span>
                </div>
              </Row>
            ))}
          </List>
        )}
      {target && (
        <DeleteDialog path={`/spots/${target.id}`} title={`Delete ${target.title}?`} message={DELETE_SPACE} onClose={() => setTarget(null)}
          onDeleted={() => { setData(list => list.filter(s => s.id !== target.id)); setTarget(null) }} />
      )}
    </Page>
  )
}
