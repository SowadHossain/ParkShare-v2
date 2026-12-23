import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { Dialog } from './Modal.jsx'
import Logo from './Logo.jsx'

// Phone header plus the account sheet its avatar opens. Shared by all three signed-in portals.
export default function MobileHeader({ home, tag, links }) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const close = () => setOpen(false)

  return (
    <header className="md:hidden flex items-center justify-between px-4 h-[68px] bg-paper border-b border-black/10 sticky top-0 z-20">
      <Link to={home} className="min-h-[44px] flex items-center"><Logo tag={tag} /></Link>
      <button type="button" onClick={() => setOpen(true)} aria-label="Open account menu" aria-haspopup="dialog"
        className="w-11 h-11 rounded-full bg-ink flex items-center justify-center text-sm font-bold text-lime">
        {user?.name?.charAt(0)}
      </button>

      {open && (
        <Dialog onClose={close} aria-label="Account menu"
          className="mt-auto mb-0 mx-0 w-full max-w-none rounded-t-3xl md:hidden">
          <div className="px-4 pt-5 pb-6">
            <div className="flex items-center gap-3 px-3 pb-4 border-b border-black/10">
              <div className="min-w-0 flex-1">
                <div className="font-semibold truncate">{user?.name}</div>
                <div className="text-sm text-muted truncate">{user?.email}</div>
              </div>
              <button type="button" onClick={close} className="min-h-[44px] px-3 text-sm font-semibold">Close</button>
            </div>
            <nav aria-label="Account" className="py-3">
              {links.map(({ to, label }) => (
                <Link key={to} to={to} onClick={close}
                  className="flex items-center justify-between px-3 min-h-[48px] rounded-control font-medium hover:bg-paper2">
                  {label}
                  <span aria-hidden="true" className="text-muted">→</span>
                </Link>
              ))}
            </nav>
            <button type="button" onClick={() => { logout(); navigate('/') }}
              className="w-full min-h-[48px] rounded-control border border-danger text-danger text-sm font-semibold">
              Sign out
            </button>
          </div>
        </Dialog>
      )}
    </header>
  )
}
