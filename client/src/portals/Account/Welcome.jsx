import { useNavigate } from 'react-router-dom'
import axios from 'axios'
import { useAuth, API } from '../../context/AuthContext.jsx'
import Button from '../../components/UI/Button.jsx'

const COPY = {
  driver: {
    steps: ['Choose a space and a time.', 'The host approves your request.', 'Pay to confirm, then park.'],
    note: 'You’re only charged after the host approves.',
    action: 'Find parking', to: '/driver/search',
  },
  host: {
    steps: ['Pin your driveway and add a few details.', 'Set your hourly price.', 'Approve the drivers who ask to park.'],
    note: 'You keep 85% of every booking.',
    action: 'List a space', to: '/host/spots/new/location',
  },
}

export default function Welcome() {
  const { user, setUser } = useAuth()
  const navigate = useNavigate()
  const copy = COPY[user.role]

  function go(to) {
    // Saved in the background: a failed save only means this page shows once more next time.
    axios.post(`${API}/auth/onboarded`).catch(() => {})
    setUser(u => ({ ...u, onboarded: true }))
    navigate(to)
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 md:py-20">
      <img src="/favicon.svg" alt="" className="w-16 h-16 mb-6" />
      <h1 className="text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight">
        Welcome, {user.name?.split(' ')[0]}
      </h1>
      <ol className="mt-6 bg-white border border-ink/20 rounded-panel px-5">
        {copy.steps.map((step, i) => (
          <li key={step} className="flex gap-4 py-4 border-t border-ink/10 first:border-t-0">
            <span className="font-mono font-bold">{i + 1}</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
      <p className="mt-4 text-sm text-muted">{copy.note}</p>
      <div className="mt-8 flex flex-col gap-3">
        <Button fullWidth onClick={() => go(copy.to)}>{copy.action}</Button>
        <Button fullWidth variant="secondary" onClick={() => go(`/${user.role}/dashboard`)}>Go to home</Button>
      </div>
    </div>
  )
}
