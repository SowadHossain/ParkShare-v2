import { NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { useEffect } from 'react'
import Logo from '../../components/UI/Logo.jsx'
import MobileHeader from '../../components/UI/MobileMenu.jsx'

const NAV = [
  { to: '/admin',              label: 'Dashboard', short: 'Home', end: true },
  { to: '/admin/users',        label: 'Users' },
  { to: '/admin/spots',        label: 'Spaces' },
  { to: '/admin/reviews',      label: 'Reviews' },
  { to: '/admin/kyc-requests', label: 'ID requests', short: 'IDs' },
]

const DRAWER_LINKS = [{ to: '/admin/kyc', label: 'Verified ID list' }, { to: '/', label: 'Back to site' }]

export default function AdminLayout() {
  const { user, loading, logout } = useAuth()
  const navigate = useNavigate()
  const { key } = useLocation()

  useEffect(() => {
    if (!loading && (!user || user.role !== 'admin')) navigate('/login', { replace: true })
  }, [user, loading, navigate])

  if (loading || !user) return null

  const quiet = 'w-full flex items-center px-3 min-h-[44px] rounded-control text-sm text-paper/70 hover:text-paper transition-colors'

  return (
    <div className="flex min-h-screen bg-paper">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-60 bg-ink text-paper flex-col flex-shrink-0 h-screen sticky top-0">
        <div className="px-6 py-6 border-b border-white/10">
          <Logo reverse tag="ADMIN" />
          <div className="mt-3 text-sm text-paper/70 truncate">{user.name}</div>
        </div>
        <nav aria-label="Main" className="flex-1 px-3 py-4 space-y-1">
          {NAV.map(({ to, label, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center px-3 min-h-[44px] rounded-control text-sm font-medium transition-colors ${
                  isActive ? 'bg-lime text-ink' : 'text-paper/70 hover:text-paper hover:bg-white/5'
                }`
              }>
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="px-3 py-4 border-t border-white/10">
          <NavLink to="/admin/kyc" className={quiet}>Verified ID list</NavLink>
          <NavLink to="/" className={quiet}>Back to site</NavLink>
          <button type="button" onClick={() => { logout(); navigate('/') }} className={quiet}>Sign out</button>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <MobileHeader home="/admin" tag="ADMIN" links={DRAWER_LINKS} />

        {/* Content */}
        <main className="flex-1 overflow-y-auto pb-28 md:pb-0">
          <div key={key} className="page-transition">
            <Outlet />
          </div>
        </main>
      </div>

      {/* Floating pill nav — mobile only */}
      <nav aria-label="Main" className="md:hidden pill-nav">
        {NAV.map(({ to, label, short, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) => `pill-nav-item${isActive ? ' active' : ''}`}
            style={{ paddingInline: 9 }}>
            {short || label}
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
