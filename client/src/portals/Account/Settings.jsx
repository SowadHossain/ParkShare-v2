import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth, API } from '../../context/AuthContext.jsx'
import { errorText } from '../../utils/format.js'
import Page, { Details, Panel } from '../../components/UI/Page.jsx'
import Button from '../../components/UI/Button.jsx'
import Field, { FormError } from '../../components/UI/Field.jsx'
import ConfirmDialog from '../../components/UI/ConfirmDialog.jsx'

const EMPTY = { current: '', next: '', confirm: '' }

function PasswordForm({ user }) {
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [saved, setSaved] = useState(false)
  const field = name => ({ value: form[name], onChange: e => setForm(f => ({ ...f, [name]: e.target.value })) })

  async function handleSubmit(e) {
    e.preventDefault()
    setSaved(false)
    if (form.next !== form.confirm) { setError('The new passwords don’t match.'); return }
    setSaving(true)
    setError('')
    try {
      await axios.put(`${API}/users/${user.id}`, { currentPassword: form.current, password: form.next })
      setForm(EMPTY)
      setSaved(true)
    } catch (err) {
      setError(errorText(err, 'Couldn’t change your password.'))
    } finally {
      setSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <Field label="Current password" type="password" required autoComplete="current-password" {...field('current')} />
      <Field label="New password" type="password" required minLength={8} autoComplete="new-password" hint="At least 8 characters." {...field('next')} />
      <Field label="Repeat new password" type="password" required autoComplete="new-password" {...field('confirm')} />
      <div>
        <FormError>{error}</FormError>
        <Button type="submit" variant="secondary" disabled={saving}>{saving ? 'Saving…' : 'Change password'}</Button>
        <span role="status" className="ml-3 text-sm font-medium text-success">{saved && '✓ Password changed'}</span>
      </div>
    </form>
  )
}

export default function Settings() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [confirming, setConfirming] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const [error, setError] = useState('')
  const isDriver = user.role === 'driver'

  function leave() { logout(); navigate('/') }

  async function handleDelete() {
    setDeleting(true)
    setError('')
    try {
      await axios.delete(`${API}/users/${user.id}`)
      leave()
    } catch (err) {
      setError(errorText(err, 'Couldn’t delete your account.'))
      setDeleting(false)
    }
  }

  return (
    <Page title="Settings" back={[`/${user.role}/profile`, 'Profile']}>
      <Panel title="Verified details">
        <Details rows={[
          ['National ID', user.nid ? `•••• ${user.nid.slice(-4)}` : 'Not provided', true],
          isDriver && ['Licence plate', user.license_plate || 'Not provided', true],
          ['Status', '✓ Approved'],
        ]} />
      </Panel>

      <Panel title="Password">
        {user.google_id
          ? <p className="text-sm text-muted">You sign in with Google, so there’s no ParkShare password to change.</p>
          : <PasswordForm user={user} />}
      </Panel>

      <Panel title="Sign out">
        <Button variant="secondary" onClick={leave}>Sign out</Button>
      </Panel>

      <Panel title="Delete account">
        <p className="mb-4 text-sm text-muted leading-relaxed">
          {isDriver
            ? 'Removes your profile, vehicle, booking history and reviews. Cancel any open bookings first.'
            : 'Removes your profile, spaces, booking history and earnings records. Cancel any open bookings first.'}
        </p>
        <button type="button" onClick={() => { setError(''); setConfirming(true) }}
          className="min-h-[48px] px-5 rounded-control border border-danger text-danger text-sm font-semibold hover:bg-danger/10">
          Delete account
        </button>
      </Panel>

      <ConfirmDialog open={confirming} onClose={() => setConfirming(false)} onConfirm={handleDelete}
        title="Delete your account?" message="This can’t be undone."
        confirmLabel={deleting ? 'Deleting…' : 'Delete account'} danger busy={deleting} error={error} />
    </Page>
  )
}
