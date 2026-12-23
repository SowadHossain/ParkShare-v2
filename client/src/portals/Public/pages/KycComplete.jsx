import { useEffect, useState } from 'react'
import { Navigate, useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth, API } from '../../../context/AuthContext.jsx'
import Button from '../../../components/UI/Button.jsx'
import Field, { FormError } from '../../../components/UI/Field.jsx'
import { RoleToggle } from '../components/AuthParts.jsx'

export default function KycComplete() {
  const { user, loading: checkingUser, login } = useAuth()
  const navigate = useNavigate()

  // Resubmitting starts from what was sent before, so only the mistake needs fixing.
  const [form, setForm] = useState({
    role: user?.role === 'host' ? 'host' : 'driver',
    nid: user?.nid || '',
    license_plate: user?.license_plate || '',
  })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  // After a reload the account arrives late, so fill the form once it does.
  useEffect(() => {
    if (user) setForm({ role: user.role === 'host' ? 'host' : 'driver', nid: user.nid || '', license_plate: user.license_plate || '' })
  }, [user?.id])

  function set(field, val) { setForm(f => ({ ...f, [field]: val })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await axios.post(`${API}/auth/complete-kyc`, {
        nid: form.nid,
        license_plate: form.role === 'driver' ? form.license_plate : undefined,
        role: form.role,
      })
      login(data.token, data.user)
      navigate('/kyc-pending')
    } catch (err) {
      setError(err.response?.data?.message || 'Couldn’t send your details. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  if (checkingUser) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin' || user.kyc_status === 'approved') return <Navigate to={`/${user.role}/dashboard`} replace />

  return (
    <div className="max-w-md mx-auto px-4 py-10 md:py-16">
      <h1 className="text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight mb-3">Verify your identity</h1>
      <p className="text-muted mb-8 leading-relaxed">
        Drivers park at people’s homes, so we check everyone’s ID. Our team reviews your details before you can book or host.
      </p>

      <FormError>{error}</FormError>
      <RoleToggle value={form.role} onChange={role => set('role', role)} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="National ID number" required value={form.nid} onChange={e => set('nid', e.target.value)} />
        {form.role === 'driver' && (
          <Field label="Licence plate" required placeholder="DHK-1234" className="font-mono"
            value={form.license_plate} onChange={e => set('license_plate', e.target.value.toUpperCase())} />
        )}
        <Button type="submit" disabled={loading} fullWidth>{loading ? 'Sending…' : 'Send for review'}</Button>
      </form>
    </div>
  )
}
