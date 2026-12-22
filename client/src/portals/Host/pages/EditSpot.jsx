import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import axios from 'axios'
import { API } from '../../../context/AuthContext.jsx'
import useApi from '../../../utils/useApi.js'
import { errorText } from '../../../utils/format.js'
import { MIN_PRICE } from '../listingDraft.js'
import PhotoPicker from '../components/PhotoPicker.jsx'
import SpotEditor from '../components/SpotEditor.jsx'
import Page from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import Field, { FormError } from '../../../components/UI/Field.jsx'

export default function EditSpot() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: spot, loading, error, reload } = useApi(`/spots/${id}`)
  const [form, setForm] = useState(null)
  const [files, setFiles] = useState([])
  const [saving, setSaving] = useState(false)
  const [problem, setProblem] = useState('')

  useEffect(() => {
    if (!spot) return
    setForm({
      title: spot.title, address: spot.address, hourlyPrice: parseFloat(spot.hourly_price),
      description: spot.description || '', rules: spot.rules || '', vehicleSize: spot.vehicle_size,
      availableFrom: spot.available_from?.slice(0, 5) || '', availableTo: spot.available_to?.slice(0, 5) || '',
      images: spot.images || [],
    })
  }, [spot])

  if (error) return <LoadError status={error} what="this space" onRetry={reload} />
  if (loading || !form) return <Loader />

  const update = patch => setForm(f => ({ ...f, ...patch }))
  const details = `/host/spots/${id}`

  async function handleSave(e) {
    e.preventDefault()
    setSaving(true)
    setProblem('')
    try {
      await axios.put(`${API}/spots/${id}`, {
        title: form.title, address: form.address, hourly_price: form.hourlyPrice,
        description: form.description, rules: form.rules, vehicle_size: form.vehicleSize,
        available_from: form.availableFrom || null, available_to: form.availableTo || null,
        images: form.images,
      })
      if (files.length) {
        const body = new FormData()
        files.forEach(f => body.append('images', f))
        await axios.post(`${API}/spots/${id}/images`, body)
      }
      navigate(details)
    } catch (err) {
      setProblem(errorText(err, 'Couldn’t save every change.'))
      setSaving(false)
    }
  }

  return (
    <Page title="Edit space" back={[details, 'Space']} width="narrow">
      <form onSubmit={handleSave} className="flex flex-col gap-5">
        <Field label="Address" required maxLength={300} value={form.address} onChange={e => update({ address: e.target.value })} />
        <Field label="Price per hour (৳)" type="number" inputMode="numeric" required min={MIN_PRICE} max={5000} step={1} className="font-mono"
          hint="Existing bookings keep the price they were made at."
          value={form.hourlyPrice || ''} onChange={e => update({ hourlyPrice: Number(e.target.value) })} />
        <SpotEditor form={form} onChange={update} />
        <PhotoPicker urls={form.images} onUrls={images => update({ images })} files={files} onFiles={setFiles} />
        <div>
          <FormError>{problem}</FormError>
          <div className="flex gap-3">
            <Button variant="secondary" to={details}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={saving}>{saving ? 'Saving…' : 'Save changes'}</Button>
          </div>
        </div>
      </form>
    </Page>
  )
}
