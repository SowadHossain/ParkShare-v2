import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import axios from 'axios'
import { useAuth, API } from '../../../context/AuthContext.jsx'
import Button from '../../../components/UI/Button.jsx'
import Field, { FormError } from '../../../components/UI/Field.jsx'
import { GoogleSignIn } from '../components/AuthParts.jsx'

// Shown on the dev server only; a production build never offers them.
const DEMO_ACCOUNTS = !import.meta.env.DEV ? [] : [
  { email: 'driver@demo.com', password: 'password123', role: 'Driver' },
  { email: 'host@demo.com', password: 'password123', role: 'Host' },
  { email: 'admin@demo.com', password: 'password123', role: 'Admin' },
]

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState(params.get('error') === 'oauth' ? 'Google sign-in didn’t finish. If you signed up with a password, use your email instead.' : '')
  const [loading, setLoading] = useState(false)

  function set(field, val) { setForm(f => ({ ...f, [field]: val })) }

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await axios.post(`${API}/auth/login`, form)
      login(res.data.token, res.data.user)
      const { role, kyc_status, onboarded, nid } = res.data.user
      if (role === 'admin') {
        navigate('/admin/dashboard')
      } else if (kyc_status === 'rejected') {
        navigate('/kyc-rejected')
      } else if (kyc_status !== 'approved') {
        navigate(nid ? '/kyc-pending' : '/kyc-complete')
      } else if (!onboarded) {
        navigate(`/${role}/welcome`)
      } else {
        navigate(`/${role}/dashboard`)
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Couldn’t sign in. Check your connection and try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="grid lg:grid-cols-2 min-h-[calc(100dvh-69px)]">
      <div className="px-4 py-10 md:py-16 flex justify-center">
        <div className="max-w-sm w-full">
          <h1 className="text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight mb-8">Sign in</h1>

          <FormError>{error}</FormError>

          <form onSubmit={handleSubmit} className="flex flex-col gap-5">
            <Field label="Email" type="email" required autoComplete="email" value={form.email} onChange={e => set('email', e.target.value)} />
            <Field label="Password" type="password" required autoComplete="current-password" value={form.password} onChange={e => set('password', e.target.value)} />
            <Button type="submit" disabled={loading} fullWidth>{loading ? 'Signing in…' : 'Sign in'}</Button>
          </form>
          <Link to="/forgot-password" className="mt-1 min-h-[44px] inline-flex items-center text-sm font-medium text-muted hover:text-ink">Forgot your password?</Link>

          <GoogleSignIn />

          <p className="mt-6 text-sm text-muted">
            New to ParkShare?{' '}
            <Link to="/register" className="font-semibold text-ink underline underline-offset-4">Create an account</Link>
          </p>

          {DEMO_ACCOUNTS.length > 0 && (
            <details className="mt-8 border-t border-ink/20 pt-2">
              <summary className="min-h-[44px] flex items-center cursor-pointer text-sm font-semibold">Use a demo account</summary>
              <div className="flex flex-wrap gap-2 pt-1">
                {DEMO_ACCOUNTS.map(({ role, email, password }) => (
                  <Button key={role} variant="secondary" onClick={() => setForm({ email, password })}>{role}</Button>
                ))}
              </div>
              <p className="mt-2 text-sm text-muted">Fills in the form above. Then choose Sign in.</p>
            </details>
          )}
        </div>
      </div>

      <div className="hidden lg:flex bg-ink text-paper p-14 flex-col justify-between">
        <img src="/mark-lime.svg" alt="" className="w-40" />
        <div>
          <p className="text-5xl font-bold tracking-tight leading-[1.05]">Park by the hour.</p>
          <p className="mt-4 text-paper/70 max-w-sm leading-relaxed">Know where to turn, what you’ll pay and whether the space is yours.</p>
        </div>
      </div>
    </div>
  )
}
