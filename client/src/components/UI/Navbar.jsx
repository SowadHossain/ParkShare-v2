import { NavLink, Link } from 'react-router-dom'
import Logo from './Logo.jsx'
import { useAuth } from '../../context/AuthContext.jsx'

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/how-it-works', label: 'How it works' },
  { to: '/about', label: 'About' },
]

const CTA = 'min-h-[44px] px-3 sm:px-4 flex items-center bg-lime text-ink border border-ink rounded-control text-sm font-semibold hover:bg-lime/80 transition-colors'

export function PublicNavbar() {
  const { user } = useAuth()
  return (
    <nav aria-label="Main" className="flex items-center justify-between gap-1 px-3 sm:px-4 md:px-14 py-3 border-b border-black/10 bg-paper">
      <Link to="/" className="min-h-[44px] flex items-center"><Logo /></Link>
      <div className="hidden md:flex items-center gap-7 text-sm font-medium">
        {LINKS.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `min-h-[44px] flex items-center border-b-2 transition-colors ${
              isActive ? 'text-ink border-ink' : 'text-muted border-transparent hover:text-ink'
            }`}>
            {label}
          </NavLink>
        ))}
      </div>
      <div className="flex items-center gap-1 sm:gap-3 whitespace-nowrap">
        {user ? <Link to={`/${user.role}/dashboard`} className={CTA}>My account</Link> : (
          <>
            <Link to="/login" className="min-h-[44px] px-2 flex items-center text-sm font-medium text-muted hover:text-ink transition-colors">Sign in</Link>
            <Link to="/register" className={CTA}>Get started</Link>
          </>
        )}
      </div>
    </nav>
  )
}
