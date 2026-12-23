import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { errorText, openHours, rate, sizeLabel } from '../../../utils/format.js'
import DeleteDialog, { DELETE_SPACE } from '../components/DeleteDialog.jsx'
import Page, { Details, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import ReviewList from '../../../components/UI/ReviewList.jsx'
import SpaceStatus from '../../../components/UI/SpaceStatus.jsx'
import { FormError } from '../../../components/UI/Field.jsx'

export default function AdminSpotDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: spot, setData, loading, error, reload } = useApi(`/spots/${id}`)
  const { data: reviews } = useApi(`/reviews/spot/${id}`)
  const [saving, setSaving] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [problem, setProblem] = useState('')

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this space" onRetry={reload} />

  async function toggleActive() {
    setSaving(true)
    setProblem('')
    try {
      const { data } = await axios.patch(`${API}/spots/${id}`, { is_active: !spot.is_active })
      setData(s => ({ ...s, is_active: data.is_active }))
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t change this space.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <Page title={spot.title} intro={spot.address} back={['/admin/spots', 'Spaces']}>
      {spot.images?.length > 0 && (
        <div className="mb-5 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {spot.images.map((src, i) => <img key={src} src={src} alt={`Photo ${i + 1}`} className="w-full h-32 object-cover rounded-control bg-paper2" />)}
        </div>
      )}
      <Panel>
        <div className="mb-3"><SpaceStatus active={spot.is_active} /></div>
        <Details rows={[
          ['Host', <Link to={`/admin/users/${spot.host_id}`} className="underline underline-offset-4">{spot.host_name}</Link>],
          ['Price', rate(spot.hourly_price), true],
          ['Fits up to', sizeLabel(spot.vehicle_size)],
          ['Open', openHours(spot), true],
          ['Bookings', spot.booking_count],
        ]} />
        {spot.description && <p className="pt-4 border-t border-ink/10 leading-relaxed whitespace-pre-line">{spot.description}</p>}
        {spot.rules && (
          <div className="mt-4 pt-4 border-t border-ink/10">
            <h2 className="mb-1 font-semibold">House rules</h2>
            <p className="leading-relaxed whitespace-pre-line">{spot.rules}</p>
          </div>
        )}
      </Panel>
      {reviews && <Panel title="Reviews"><ReviewList reviews={reviews} /></Panel>}

      <FormError>{problem}</FormError>
      <div className="flex flex-wrap justify-between gap-3">
        <Button variant="secondary" disabled={saving} onClick={toggleActive}>{spot.is_active ? 'Pause space' : 'Let it take bookings'}</Button>
        <Button variant="danger" onClick={() => setDeleting(true)}>Delete space</Button>
      </div>
      {deleting && (
        <DeleteDialog path={`/spots/${id}`} title={`Delete ${spot.title}?`} message={DELETE_SPACE}
          onClose={() => setDeleting(false)} onDeleted={() => navigate('/admin/spots', { replace: true })} />
      )}
    </Page>
  )
}
