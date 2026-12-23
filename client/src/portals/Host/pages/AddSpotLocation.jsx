import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDraft } from '../listingDraft.js'
import LocationPicker from '../components/LocationPicker.jsx'
import WizardStep from '../components/WizardStep.jsx'
import Button from '../../../components/UI/Button.jsx'
import Field, { FormError } from '../../../components/UI/Field.jsx'

export default function AddSpotLocation() {
  const navigate = useNavigate()
  const { draft, update } = useDraft()
  const [problem, setProblem] = useState('')
  const [locating, setLocating] = useState(false)
  const pinned = draft.lat && draft.lng

  function setPin(pin) { update(pin); setProblem('') }

  function locate() {
    if (!navigator.geolocation) { setProblem('This browser can’t share your location. Tap the map instead.'); return }
    setLocating(true)
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setPin({ lat: coords.latitude, lng: coords.longitude }); setLocating(false) },
      () => { setProblem('Your location is blocked. Allow it in the browser, or tap the map.'); setLocating(false) },
      { enableHighAccuracy: true, timeout: 15000 }
    )
  }

  function handleSubmit(e) {
    e.preventDefault()
    if (!pinned) { setProblem('Place a pin first.'); return }
    navigate('/host/spots/new/details')
  }

  return (
    <WizardStep step={0} title="Where is your space?" intro="Tap the map where drivers should park, not at your front door.">
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <div>
          <div className="h-[42vh] min-h-[260px] rounded-panel overflow-hidden border border-ink/20">
            <LocationPicker lat={draft.lat} lng={draft.lng} onChange={setPin} />
          </div>
          <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
            <span role="status" className={`text-sm font-medium ${pinned ? 'text-success' : 'text-muted'}`}>
              {pinned ? '✓ Pin placed. Tap elsewhere to move it.' : 'No pin yet'}
            </span>
            <Button variant="secondary" onClick={locate} disabled={locating}>{locating ? 'Finding you…' : 'Use my current location'}</Button>
          </div>
        </div>
        <Field label="Address" required maxLength={300} autoComplete="street-address" placeholder="Road 113, Gulshan 2, Dhaka"
          value={draft.address} onChange={e => update({ address: e.target.value })} />
        <div>
          <FormError>{problem}</FormError>
          <Button type="submit" fullWidth>Continue</Button>
        </div>
      </form>
    </WizardStep>
  )
}
