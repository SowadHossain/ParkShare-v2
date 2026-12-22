import { useState } from 'react'
import { useParams } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { errorText, openHours, rate, sizeLabel } from '../../../utils/format.js'
import Page, { Details, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import ReviewList from '../../../components/UI/ReviewList.jsx'
import SpaceStatus from '../../../components/UI/SpaceStatus.jsx'
import { FormError } from '../../../components/UI/Field.jsx'

export default function HostSpotDetails() {
  const { id } = useParams()
  const { data: spot, setData, loading, error, reload } = useApi(`/spots/${id}`)
  const { data: reviews } = useApi(`/reviews/spot/${id}`)
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState('')

  if (loading) return <Loader />
  if (error) return <LoadError status={error} what="this space" onRetry={reload} />

  async function toggleActive() {
    setSaving(true)
    setProblem('')
    try {
      const { data } = await axios.put(`${API}/spots/${id}`, { is_active: !spot.is_active })
      setData(s => ({ ...s, is_active: data.is_active }))
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t change this space.'))
    } finally {
      setSaving(false)
    }
  }

  const rating = parseFloat(spot.avg_rating || 0)

  return (
    <Page title={spot.title} intro={spot.address} back={['/host/spots', 'My spaces']}>
      <FormError>{problem}</FormError>
      <Panel>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <SpaceStatus active={spot.is_active} />
            <p className="mt-2 text-sm text-muted">
              {spot.is_active ? 'Drivers can find and request it.' : 'Hidden from search. Existing bookings still stand.'}
            </p>
          </div>
          <Button variant={spot.is_active ? 'secondary' : 'primary'} disabled={saving} onClick={toggleActive}>
            {spot.is_active ? 'Pause' : 'Take bookings'}
          </Button>
        </div>
      </Panel>

      {spot.images?.length > 0 && (
        <div className="mb-5 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {spot.images.map((src, i) => <img key={src} src={src} alt={`Photo ${i + 1}`} className="w-full h-32 object-cover rounded-control bg-paper2" />)}
        </div>
      )}

      <Panel title="Listing" action={<Button variant="secondary" to={`/host/spots/${id}/edit`}>Edit space</Button>}>
        <Details rows={[
          ['Price', rate(spot.hourly_price), true],
          ['Fits up to', sizeLabel(spot.vehicle_size)],
          ['Open', openHours(spot), true],
          ['Rating', rating ? `★ ${rating.toFixed(1)}` : 'No reviews yet'],
          ['Bookings', spot.booking_count],
        ]} />
        {spot.description && <p className="pt-4 border-t border-ink/10 leading-relaxed whitespace-pre-line">{spot.description}</p>}
        {spot.rules && (
          <div className="mt-4 pt-4 border-t border-ink/10">
            <h3 className="mb-1 font-semibold">House rules</h3>
            <p className="leading-relaxed whitespace-pre-line">{spot.rules}</p>
          </div>
        )}
      </Panel>

      {reviews && <Panel title="Reviews"><ReviewList reviews={reviews} /></Panel>}

      <Button variant="ghost" to={`/host/spots/${id}/delete`} className="!text-danger !px-0">Delete this space</Button>
    </Page>
  )
}
