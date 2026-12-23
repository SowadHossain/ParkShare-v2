import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth, API } from '../../context/AuthContext.jsx'
import { errorText, SIZES } from '../../utils/format.js'
import Page from '../../components/UI/Page.jsx'
import Button from '../../components/UI/Button.jsx'
import Field, { FormError, Select, TextArea } from '../../components/UI/Field.jsx'
import AvatarUpload from '../../components/UI/AvatarUpload.jsx'

const VEHICLE = ['vehicle_make', 'vehicle_model', 'vehicle_color', 'vehicle_size']

export default function EditProfile() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const isDriver = user.role === 'driver'
  const [form, setForm] = useState(() =>
    Object.fromEntries(['name', 'phone', 'bio', ...(isDriver ? VEHICLE : [])].map(k => [k, user[k] || '']))
  )
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const field = name => ({ value: form[name], onChange: e => setForm(f => ({ ...f, [name]: e.target.value })) })

  async function handleSubmit(e) {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const { data } = await axios.put(`${API}/users/${user.id}`, isDriver ? { ...form, vehicle_size: form.vehicle_size || null } : form)
      setUser(u => ({ ...u, ...data }))
      navigate(`/${user.role}/profile`)
    } catch (err) {
      setError(errorText(err, 'Couldn’t save your profile.'))
      setSaving(false)
      window.scrollTo(0, 0)
    }
  }

  return (
    <Page title="Edit profile" back={[`/${user.role}/profile`, 'Profile']} width="narrow">
      <FormError>{error}</FormError>
      <div className="mb-8"><AvatarUpload user={user} onUploaded={url => setUser(u => ({ ...u, avatar_url: url }))} /></div>
      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Full name" required autoComplete="name" {...field('name')} />
        <Field label="Phone" type="tel" autoComplete="tel" placeholder="+880 17…"
          hint={isDriver ? 'Shared with the host once you’ve paid.' : 'Shared with the driver once they’ve paid.'} {...field('phone')} />
        <TextArea label="About you (optional)" rows={3} {...field('bio')} />
        <Field label="Email" value={user.email} disabled hint="Your email can’t be changed." />

        {isDriver && (
          <>
            <h2 className="mt-3 pt-6 border-t border-ink/20 text-xl font-bold">Your vehicle</h2>
            <Select label="Size" options={[['', 'Choose a size'], ...SIZES]} {...field('vehicle_size')} />
            <Field label="Make" placeholder="Toyota" {...field('vehicle_make')} />
            <Field label="Model" placeholder="Corolla" {...field('vehicle_model')} />
            <Field label="Colour" placeholder="White" {...field('vehicle_color')} />
            <Field label="Licence plate" className="font-mono" value={user.license_plate || ''} disabled
              hint="Set when your ID was checked, so it can’t be changed here." />
          </>
        )}
        <Button type="submit" disabled={saving} fullWidth>{saving ? 'Saving…' : 'Save changes'}</Button>
      </form>
    </Page>
  )
}
