import { useAuth } from '../../../context/AuthContext.jsx'
import { useNavigate } from 'react-router-dom'
import Button from '../../../components/UI/Button.jsx'

export default function KycRejected() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  return (
    <div className="max-w-md mx-auto px-4 py-10 md:py-16">
      <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold bg-danger/10 text-danger">
        <span aria-hidden="true">!</span> Not approved
      </div>
      <h1 className="mt-4 text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight">We couldn’t verify your ID</h1>
      <p className="mt-3 text-muted leading-relaxed">
        Read the reason in your notifications, correct your details and send them again.
      </p>
      <div className="mt-8 flex flex-col gap-3">
        <Button to="/kyc-complete" fullWidth>Correct my details</Button>
        {user && <Button to={`/${user.role}/notifications`} variant="secondary" fullWidth>Read the reason</Button>}
        <Button variant="ghost" fullWidth onClick={() => { logout(); navigate('/') }}>Sign out</Button>
      </div>
    </div>
  )
}
