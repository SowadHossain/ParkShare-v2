import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth, API } from '../../../context/AuthContext.jsx'
import Button from '../../../components/UI/Button.jsx'
import Field, { FormError } from '../../../components/UI/Field.jsx'
import { GoogleSignIn, RoleToggle } from '../components/AuthParts.jsx'

export default function Register() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const defaultRole = params.get('role') === 'host' ? 'host' : 'driver'

  const [form, setForm] = useState({ name: '', email: '', password: '', phone: '', role: defaultRole, nid: '', license_plate: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  function set(field, val) { setForm(f => ({ ...f, [field]: val })) }
  const field = name => ({ value: form[name], onChange: e => set(name, e.target.value) })

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await axios.post(`${API}/auth/register`, form)
      login(res.data.token, res.data.user)
      navigate('/kyc-pending')
    } catch (err) {
      setError(err.response?.data?.message || 'Couldn’t create your account. Check your connection and try again.')
      window.scrollTo(0, 0)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-10 md:py-16">
      <h1 className="text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight mb-8">Create an account</h1>

      <FormError>{error}</FormError>
      <RoleToggle value={form.role} onChange={role => set('role', role)} />

      <form onSubmit={handleSubmit} className="flex flex-col gap-5">
        <Field label="Full name" required autoComplete="name" {...field('name')} />
        <Field label="Email" type="email" required autoComplete="email" {...field('email')} />
        <Field label="Phone (optional)" type="tel" autoComplete="tel" placeholder="+880 17…" {...field('phone')} />
        <Field label="Password" type="password" required minLength={6} autoComplete="new-password" hint="At least 6 characters." {...field('password')} />

        <div className="mt-3 pt-6 border-t border-ink/20">
          <h2 className="text-xl font-bold">Verify your identity</h2>
          <p className="mt-1 text-sm text-muted leading-relaxed">
            Drivers park at people’s homes, so we check everyone’s ID. Our team reviews your details before you can book or host.
          </p>
        </div>
        <Field label="National ID number" required {...field('nid')} />
        {form.role === 'driver' && (
          <Field label="Licence plate" required placeholder="DHK-1234" className="font-mono"
            value={form.license_plate} onChange={e => set('license_plate', e.target.value.toUpperCase())} />
        )}

        <Button type="submit" disabled={loading} fullWidth>{loading ? 'Creating account…' : 'Create account'}</Button>
      </form>

      <GoogleSignIn />

      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-ink underline underline-offset-4">Sign in</Link>
      </p>
    </div>
  )
}
