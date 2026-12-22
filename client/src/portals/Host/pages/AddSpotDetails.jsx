import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { draftPhotos, useDraft } from '../listingDraft.js'
import PhotoPicker from '../components/PhotoPicker.jsx'
import SpotEditor from '../components/SpotEditor.jsx'
import WizardStep from '../components/WizardStep.jsx'
import Button from '../../../components/UI/Button.jsx'

export default function AddSpotDetails() {
  const navigate = useNavigate()
  const { draft, update } = useDraft()
  const [files, setFiles] = useState(draftPhotos.files)

  function changeFiles(next) { draftPhotos.files = next; setFiles(next) }

  return (
    <WizardStep step={1} title="Describe your space">
      <form onSubmit={e => { e.preventDefault(); navigate('/host/spots/new/pricing') }} className="flex flex-col gap-5">
        <SpotEditor form={draft} onChange={update} />
        <PhotoPicker files={files} onFiles={changeFiles} />
        <div className="flex gap-3">
          <Button variant="secondary" to="/host/spots/new/location">Back</Button>
          <Button type="submit" className="flex-1">Continue</Button>
        </div>
      </form>
    </WizardStep>
  )
}
