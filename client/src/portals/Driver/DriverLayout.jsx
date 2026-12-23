import { Outlet, Navigate, NavLink, Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import Loader from '../../components/UI/Loader.jsx'
import Logo from '../../components/UI/Logo.jsx'
import MobileHeader from '../../components/UI/MobileMenu.jsx'

const NAV = [
  { to: '/driver/dashboard',     label: 'Home', end: true },
  { to: '/driver/search',        label: 'Search' },
  { to: '/driver/bookings',      label: 'Bookings' },
  { to: '/driver/notifications', label: 'Alerts' },
]

const DRAWER_LINKS = [
  { to: '/driver/profile',      label: 'Profile' },
  { to: '/driver/profile/edit', label: 'Edit profile' },
  { to: '/driver/settings',     label: 'Settings' },
]

function DesktopNav({ user }) {
  const { logout } = useAuth()
  const navigate = useNavigate()

  return (
    <header className="hidden md:flex items-center justify-between px-6 h-[68px] bg-paper border-b border-black/10 sticky top-0 z-30">
      <Link to="/driver/dashboard" className="min-h-[44px] flex items-center"><Logo /></Link>
      <nav aria-label="Main" className="flex items-center gap-1">
        {[...NAV, { to: '/driver/profile', label: 'Profile' }].map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) =>
              `px-4 min-h-[44px] flex items-center rounded-control text-sm font-semibold transition-colors ${
                isActive ? 'bg-ink text-paper' : 'text-muted hover:text-ink hover:bg-paper2'
              }`
            }>
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="flex items-center gap-3">
        <span className="hidden lg:inline text-sm text-muted">{user?.name?.split(' ')[0]}</span>
        <button type="button"
          onClick={() => { logout(); navigate('/') }}
          className="min-h-[44px] px-2 text-sm text-muted hover:text-ink font-medium transition-colors"
        >
          Sign out
        </button>
      </div>
    </header>
  )
}

export default function DriverLayout() {
  const { user, loading } = useAuth()
  const { key, pathname } = useLocation()

  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'driver') return <Navigate to={`/${user.role}/dashboard`} replace />
  // Without an approved ID only notifications open: that's where the reason for a rejection is.
  if (user.kyc_status !== 'approved' && pathname !== '/driver/notifications') {
    return <Navigate to={user.kyc_status === 'rejected' ? '/kyc-rejected' : user.nid ? '/kyc-pending' : '/kyc-complete'} replace />
  }
  if (!user.onboarded && pathname === '/driver/dashboard') return <Navigate to="/driver/welcome" replace />

  return (
    <div className="min-h-screen flex flex-col bg-paper">
      <DesktopNav user={user} />
      <MobileHeader home="/driver/dashboard" links={DRAWER_LINKS} />

      {/* Content */}
      <main className="flex-1 md:pb-0 pb-28">
        <div key={key} className="page-transition min-h-full">
          <Outlet />
        </div>
      </main>

      {/* Floating pill nav — mobile only */}
      <nav aria-label="Main" className="md:hidden pill-nav">
        {NAV.map(({ to, label, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `pill-nav-item${isActive ? ' active' : ''}`}>
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
