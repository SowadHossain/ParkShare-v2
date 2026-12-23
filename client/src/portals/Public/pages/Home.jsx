import { Link } from 'react-router-dom'
import { useAuth } from '../../../context/AuthContext.jsx'
import Button from '../../../components/UI/Button.jsx'
import Logo from '../../../components/UI/Logo.jsx'

const STEPS = [
  ['Find a space', 'See driveways near where you’re going, with the hourly price on the map.'],
  ['Request your hours', 'Pick a start and end time. You see the total before you ask.'],
  ['Pay and park', 'Once the host approves, pay by card. Then the space is yours.'],
]

const HOST_FACTS = [
  ['You set the hours', 'Open your driveway only when it’s free.'],
  ['You approve each driver', 'See who’s asking and when before you accept.'],
  ['You keep 85%', 'Listing is free. ParkShare takes 15% of each booking.'],
]

const PINS = [
  { left: '16%', top: '22%', price: 300 },
  { left: '70%', top: '15%', price: 400 },
  { left: '42%', top: '46%', price: 200, selected: true },
  { left: '76%', top: '56%', price: 500 },
  { left: '20%', top: '74%', price: 250 },
]

// Illustration only: the prices are examples, not live listings.
function MapArt() {
  return (
    <div aria-hidden="true" className="relative h-72 md:h-[480px] rounded-panel overflow-hidden bg-paper2 text-ink">
      <svg className="absolute inset-0 w-full h-full" viewBox="0 0 600 480" preserveAspectRatio="xMidYMid slice" fill="none">
        <g stroke="#F6F4EE">
          <path d="M-20 200 Q200 180 320 250 T620 300" strokeWidth="34" />
          <path d="M170 -20 Q220 190 280 330 T390 500" strokeWidth="26" />
          <path d="M-20 390 L620 60M470 -20 L560 500" strokeWidth="12" />
        </g>
        <path d="M-20 200 Q200 180 320 250 T620 300" stroke="#0E0E0C" strokeOpacity=".3" strokeWidth="2" strokeDasharray="10 14" />
      </svg>
      {PINS.map(({ left, top, price, selected }) => (
        <div key={left} style={{ left, top }}
          className={`absolute -translate-x-1/2 px-3 py-1.5 rounded-control border-ink font-mono text-sm font-bold ${selected ? 'bg-lime border-[3px]' : 'bg-white border'}`}>
          ৳{price}
        </div>
      ))}
    </div>
  )
}

export default function Home() {
  const { user } = useAuth()

  return (
    <>
      <section className="bg-ink text-paper px-4 md:px-14 py-12 md:py-20 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h1 className="text-5xl lg:text-7xl font-bold leading-none tracking-[-0.04em]">Park in someone’s driveway. By the hour.</h1>
          <p className="text-paper/70 text-lg mt-6 leading-relaxed max-w-lg">
            Book unused driveways across Dhaka. See the price before you ask, and pay only for the hours you need.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            {user ? (
              <Button to={`/${user.role}/dashboard`}>Go to your dashboard</Button>
            ) : (
              <>
                <Button to="/register?role=driver">Find parking</Button>
                <Button to="/register?role=host" variant="outline">List your driveway</Button>
              </>
            )}
          </div>
        </div>
        <MapArt />
      </section>

      <section className="px-4 md:px-14 py-16 md:py-24">
        <h2 className="text-4xl md:text-5xl font-bold tracking-tight">From search to parked</h2>
        <ol className="mt-10 grid md:grid-cols-3 gap-8">
          {STEPS.map(([title, detail], i) => (
            <li key={title} className="border-t border-ink pt-5">
              <span aria-hidden="true" className="font-mono font-bold">{i + 1}</span>
              <h3 className="mt-6 text-2xl font-bold tracking-tight">{title}</h3>
              <p className="mt-2 text-muted leading-relaxed">{detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-lime px-4 md:px-14 py-16 md:py-24 grid md:grid-cols-2 gap-12">
        <div>
          <h2 className="text-4xl md:text-6xl font-bold leading-[1.02] tracking-tight">Make your driveway pay rent too.</h2>
          {(!user || user.role === 'host') && (
            <Button to={user ? '/host/spots/new/location' : '/register?role=host'} variant="dark" className="mt-8">List your driveway</Button>
          )}
        </div>
        <dl>
          {HOST_FACTS.map(([title, detail]) => (
            <div key={title} className="border-t border-ink py-5">
              <dt className="text-xl font-bold">{title}</dt>
              <dd className="mt-1">{detail}</dd>
            </div>
          ))}
        </dl>
      </section>

      <footer className="bg-ink text-paper px-4 md:px-14 py-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <Logo reverse />
        <nav aria-label="Footer" className="flex gap-6 text-sm">
          <Link to="/how-it-works" className="min-h-[44px] flex items-center text-paper/70 hover:text-paper">How it works</Link>
          <Link to="/about" className="min-h-[44px] flex items-center text-paper/70 hover:text-paper">About</Link>
        </nav>
        <p className="text-sm text-paper/70">© 2026 ParkShare. NSU CSE482, Group 05.</p>
      </footer>
    </>
  )
}
