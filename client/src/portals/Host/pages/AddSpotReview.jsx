import { useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import { draftPhotos, unfinishedStep, useDraft } from '../listingDraft.js'
import { errorText, openHours, rate, sizeLabel } from '../../../utils/format.js'
import WizardStep from '../components/WizardStep.jsx'
import { Details, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import { FormError } from '../../../components/UI/Field.jsx'

export default function AddSpotReview() {
  const navigate = useNavigate()
  const { draft, clear } = useDraft()
  const [publishing, setPublishing] = useState(false)
  const [problem, setProblem] = useState('')
  const photos = draftPhotos.files

  const missing = unfinishedStep(draft)
  if (missing) return <Navigate to={`/host/spots/new/${missing}`} replace />

  async function handlePublish() {
    setPublishing(true)
    setProblem('')
    try {
      const { data: spot } = await axios.post(`${API}/spots`, {
        title: draft.title, description: draft.description, rules: draft.rules,
        address: draft.address, latitude: draft.lat, longitude: draft.lng,
        hourlyPrice: draft.hourlyPrice, vehicleSize: draft.vehicleSize,
        availableFrom: draft.availableFrom || null, availableTo: draft.availableTo || null,
      })
      // The space is live from here on, so a failed photo upload is reported rather than retried as a new listing.
      let photosFailed = false
      if (photos.length) {
        const form = new FormData()
        photos.forEach(f => form.append('images', f))
        await axios.post(`${API}/spots/${spot.id}/images`, form).catch(() => { photosFailed = true })
      }
      clear()
      navigate('/host/spots/new/published', { replace: true, state: { id: spot.id, photosFailed } })
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t publish your space.'))
      setPublishing(false)
    }
  }

  return (
    <WizardStep step={3} title="Check and publish">
      <Panel>
        <Details rows={[
          ['Title', draft.title],
          ['Address', draft.address],
          ['Fits up to', sizeLabel(draft.vehicleSize)],
          ['Open', openHours({ available_from: draft.availableFrom, available_to: draft.availableTo }), true],
          ['Photos', photos.length || 'None'],
        ]} total={['Price', rate(draft.hourlyPrice)]} />
      </Panel>
      <p className="mb-6 text-sm text-muted leading-relaxed">Drivers can find your space as soon as you publish. You approve every booking.</p>
      <FormError>{problem}</FormError>
      <div className="flex gap-3">
        <Button variant="secondary" to="/host/spots/new/pricing">Back</Button>
        <Button className="flex-1" disabled={publishing} onClick={handlePublish}>{publishing ? 'Publishing…' : 'Publish space'}</Button>
      </div>
    </WizardStep>
  )
}
