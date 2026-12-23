import { Outlet, Navigate, NavLink, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import Loader from '../../components/UI/Loader.jsx'
import Logo from '../../components/UI/Logo.jsx'
import MobileHeader from '../../components/UI/MobileMenu.jsx'

const MOBILE_NAV = [
  { to: '/host/dashboard',  label: 'Home' },
  { to: '/host/spots',      label: 'Spaces' },
  { to: '/host/bookings',   label: 'Bookings' },
  { to: '/host/earnings',   label: 'Earnings' },
]

const SIDEBAR_LINKS = [
  { to: '/host/dashboard',     label: 'Dashboard' },
  { to: '/host/spots',         label: 'My spaces' },
  { to: '/host/bookings',      label: 'Bookings' },
  { to: '/host/earnings',      label: 'Earnings' },
  { to: '/host/notifications', label: 'Notifications' },
  { to: '/host/profile',       label: 'Profile' },
]

const DRAWER_LINKS = [
  { to: '/host/notifications', label: 'Notifications' },
  { to: '/host/profile',       label: 'Profile' },
  { to: '/host/profile/edit',  label: 'Edit profile' },
  { to: '/host/settings',      label: 'Settings' },
]

function HostSidebar() {
  const { logout } = useAuth()
  const navigate = useNavigate()

  return (
    <aside className="hidden md:flex w-56 flex-shrink-0 bg-ink text-paper flex-col h-screen sticky top-0">
      <div className="px-5 py-6 border-b border-white/10"><Logo reverse tag="HOST" /></div>
      <nav aria-label="Main" className="flex-1 px-3 py-4 flex flex-col gap-1 overflow-y-auto">
        {SIDEBAR_LINKS.map(l => (
          <NavLink key={l.to} to={l.to}
            className={({ isActive }) =>
              `flex items-center px-3 min-h-[44px] rounded-control text-sm font-medium transition-colors ${
                isActive ? 'bg-lime text-ink' : 'text-paper/70 hover:text-paper hover:bg-white/5'
              }`
            }>
            {l.label}
          </NavLink>
        ))}
      </nav>
      <div className="px-3 pb-5">
        <button type="button" onClick={() => { logout(); navigate('/') }}
          className="w-full min-h-[44px] px-3 text-left text-sm text-paper/70 hover:text-paper transition-colors font-medium">
          Sign out
        </button>
      </div>
    </aside>
  )
}

export default function HostLayout() {
  const { user, loading } = useAuth()
  const { key, pathname } = useLocation()

  if (loading) return <Loader />
  if (!user) return <Navigate to="/login" replace />
  if (user.role !== 'host') return <Navigate to={`/${user.role}/dashboard`} replace />
  // Without an approved ID only notifications open: that's where the reason for a rejection is.
  if (user.kyc_status !== 'approved' && pathname !== '/host/notifications') {
    return <Navigate to={user.kyc_status === 'rejected' ? '/kyc-rejected' : user.nid ? '/kyc-pending' : '/kyc-complete'} replace />
  }
  if (!user.onboarded && pathname === '/host/dashboard') return <Navigate to="/host/welcome" replace />

  return (
    <div className="flex min-h-screen bg-paper">
      <HostSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader home="/host/dashboard" tag="HOST" links={DRAWER_LINKS} />

        {/* Content */}
        <main className="flex-1 overflow-auto pb-28 md:pb-0">
          <div key={key} className="page-transition">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Floating pill nav — mobile only */}
      <nav aria-label="Main" className="md:hidden pill-nav">
        {MOBILE_NAV.map(({ to, label }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => `pill-nav-item${isActive ? ' active' : ''}`}>
            {label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
