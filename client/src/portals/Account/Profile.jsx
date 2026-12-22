import { useAuth } from '../../context/AuthContext.jsx'
import useApi from '../../utils/useApi.js'
import { date, sizeLabel } from '../../utils/format.js'
import Page, { Details, Panel } from '../../components/UI/Page.jsx'
import Button from '../../components/UI/Button.jsx'
import Loader from '../../components/UI/Loader.jsx'
import ReviewList from '../../components/UI/ReviewList.jsx'
import Avatar from './Avatar.jsx'

export default function Profile() {
  const { user } = useAuth()
  const { data: reviews, loading, error } = useApi(`/reviews/user/${user.id}`)
  const isDriver = user.role === 'driver'
  const vehicle = [user.vehicle_color, user.vehicle_make, user.vehicle_model].filter(Boolean).join(' ')

  return (
    <Page title="Profile">
      <Panel>
        <div className="flex items-center gap-4 mb-4">
          <Avatar user={user} />
          <div className="min-w-0">
            <h2 className="text-xl font-bold break-words">{user.name}</h2>
            <div className="text-sm text-muted break-words">{user.email}</div>
          </div>
        </div>
        {user.bio && <p className="mb-4 leading-relaxed">{user.bio}</p>}
        <Details rows={[
          ['Phone', user.phone || 'Not added'],
          ['Account', isDriver ? 'Driver' : 'Host'],
          ['Member since', date(user.created_at)],
        ]} />
        <div className="mt-4 flex flex-wrap gap-3">
          <Button variant="secondary" to={`/${user.role}/profile/edit`}>Edit profile</Button>
          <Button variant="secondary" to={`/${user.role}/settings`}>Settings</Button>
        </div>
      </Panel>

      {isDriver && (
        <Panel title="Your vehicle">
          <Details rows={[
            ['Vehicle', vehicle || 'Not added'],
            ['Size', sizeLabel(user.vehicle_size)],
            ['Licence plate', user.license_plate || 'Not added', true],
          ]} />
        </Panel>
      )}

      <Panel title={isDriver ? 'Reviews from hosts' : 'Reviews from drivers'}>
        {loading ? <Loader size="sm" />
          : error ? <p className="text-sm text-muted">Couldn’t load your reviews.</p>
          : <ReviewList reviews={reviews} />}
      </Panel>
    </Page>
  )
}
