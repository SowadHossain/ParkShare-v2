import { useState } from 'react'
import axios from 'axios'
import { useAuth, API } from '../../../context/AuthContext.jsx'
import { Navigate, useNavigate } from 'react-router-dom'
import Button from '../../../components/UI/Button.jsx'

const mask = id => (id ? `•••• ${String(id).slice(-4)}` : 'Not provided')

export default function KycPending() {
  const { user, loading, setUser, logout } = useAuth()
  const navigate = useNavigate()
  const resubmit = user?.kyc_status === 'resubmit_requested'

  const [checking, setChecking] = useState(false)
  const [note, setNote] = useState('')

  async function check() {
    setChecking(true)
    setNote('')
    try {
      const { data } = await axios.get(`${API}/auth/me`)
      setUser(data)
      if (data.kyc_status === 'pending') setNote('Still under review.')
    } catch {
      setNote('Couldn’t check. Try again in a moment.')
    } finally {
      setChecking(false)
    }
  }

  if (loading) return null
  if (!user) return <Navigate to="/login" replace />
  if (user.role === 'admin' || user.kyc_status === 'approved') return <Navigate to={`/${user.role}/dashboard`} replace />
  if (user.kyc_status === 'rejected') return <Navigate to="/kyc-rejected" replace />

  const details = [
    ['Name', user?.name || 'Not provided'],
    ['Account', user?.role === 'host' ? 'Host' : 'Driver'],
    ['National ID', mask(user?.nid), true],
    ...(user?.license_plate ? [['Licence plate', user.license_plate, true]] : []),
  ]

  return (
    <div className="max-w-md mx-auto px-4 py-10 md:py-16">
      <div className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${resubmit ? 'bg-danger/10 text-danger' : 'bg-warning/10 text-warning'}`}>
        <span aria-hidden="true">{resubmit ? '!' : '◷'}</span>
        {resubmit ? 'Changes needed' : 'Under review'}
      </div>
      <h1 className="mt-4 text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight">
        {resubmit ? 'Update your details' : 'We’re checking your ID'}
      </h1>
      <p className="mt-3 text-muted leading-relaxed">
        {resubmit
          ? 'Our team couldn’t approve your account with these details. Check them against your ID, then send them again.'
          : 'You can book or host once our team approves your details. Check back here to see the result.'}
      </p>

      <h2 className="mt-8 mb-2 text-sm font-semibold">What you sent</h2>
      <dl className="bg-white border border-ink/20 rounded-panel px-4 text-sm">
        {details.map(([label, value, mono]) => (
          <div key={label} className="flex justify-between gap-4 py-3 border-t border-ink/10 first:border-t-0">
            <dt className="text-muted">{label}</dt>
            <dd className={`text-right ${mono ? 'font-mono' : 'font-medium'}`}>{value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-6 flex flex-col gap-3">
        {resubmit
          ? <Button to="/kyc-complete" fullWidth>Update details</Button>
          : <Button fullWidth disabled={checking} onClick={check}>{checking ? 'Checking…' : 'Check status'}</Button>}
        <p role="status" className="text-sm text-muted text-center empty:hidden">{note}</p>
        <Button to={`/${user.role}/notifications`} variant="secondary" fullWidth>Notifications</Button>
        <Button variant="secondary" fullWidth onClick={() => { logout(); navigate('/') }}>Sign out</Button>
      </div>
    </div>
  )
}
