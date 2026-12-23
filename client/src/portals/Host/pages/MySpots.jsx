import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { rate } from '../../../utils/format.js'
import { hasDraft } from '../listingDraft.js'
import Page, { Notice } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'
import SpaceStatus from '../../../components/UI/SpaceStatus.jsx'

export default function MySpots() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const { data: spots, loading, error, reload } = useApi(`/spots/host/${user.id}`)
  const draft = hasDraft(user.id)

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="your spaces" onRetry={reload} />

  return (
    <Page title="My spaces" width="wide"
      action={!draft && spots.length > 0 && <Button to="/host/spots/new/location">List a space</Button>}>
      {draft && (
        <Notice title="You have an unfinished listing" action={<Button to="/host/spots/new/review">Continue</Button>}>
          Your answers are saved on this device.
        </Notice>
      )}
      {!spots.length && !draft && (
        <EmptyState title="No spaces yet" message="List your driveway and approve the drivers who ask to park."
          action="List a space" onAction={() => navigate('/host/spots/new/location')} />
      )}
      <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {spots.map(s => (
          <li key={s.id}>
            <Link to={`/host/spots/${s.id}`} className="block h-full bg-white border border-ink/20 rounded-panel overflow-hidden hover:border-ink transition-colors">
              <div className="h-36 bg-paper2 flex items-center justify-center">
                {s.images?.[0]
                  ? <img src={s.images[0]} alt="" className="w-full h-full object-cover" />
                  : <img src="/logo-mark.svg" alt="" className="w-10 opacity-30" />}
              </div>
              <div className="p-4">
                <SpaceStatus active={s.is_active} />
                <div className="mt-2 font-semibold break-words">{s.title}</div>
                <div className="text-sm text-muted break-words">{s.address}</div>
                <div className="mt-3 pt-3 border-t border-ink/10 flex flex-wrap justify-between gap-2 text-sm">
                  <span className="font-mono font-bold">{rate(s.hourly_price)}</span>
                  <span className="text-muted">{parseFloat(s.avg_rating) ? `★ ${parseFloat(s.avg_rating).toFixed(1)}` : 'No reviews yet'}</span>
                </div>
              </div>
            </Link>
          </li>
        ))}
      </ul>
    </Page>
  )
}
