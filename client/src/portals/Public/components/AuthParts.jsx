import Button from '../../../components/UI/Button.jsx'
import { API } from '../../../context/AuthContext.jsx'

const ROLES = [['driver', 'I need parking'], ['host', 'I have a driveway']]

export function RoleToggle({ value, onChange }) {
  return (
    <div role="group" aria-label="Account type" className="flex gap-1 bg-paper2 rounded-control p-1 mb-6">
      {ROLES.map(([role, label]) => (
        <button key={role} type="button" aria-pressed={value === role} onClick={() => onChange(role)}
          className={`flex-1 min-h-[44px] px-2 rounded-[7px] text-sm font-semibold transition-colors ${value === role ? 'bg-ink text-paper' : 'text-muted hover:text-ink'}`}>
          {label}
        </button>
      ))}
    </div>
  )
}

export function GoogleSignIn() {
  return (
    <>
      <div className="flex items-center gap-3 my-5 text-sm text-muted">
        <div className="flex-1 h-px bg-ink/20" />
        or
        <div className="flex-1 h-px bg-ink/20" />
      </div>
      <Button href={`${API}/auth/google`} variant="secondary" fullWidth>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18">
          <path d="M17.6 9.2c0-.7-.06-1.4-.18-2H9v3.8h4.84a4.14 4.14 0 01-1.8 2.7v2.25h2.92c1.7-1.57 2.7-3.9 2.7-6.75z" fill="#4285F4" />
          <path d="M9 18c2.43 0 4.47-.8 5.96-2.18l-2.92-2.26c-.8.55-1.84.87-3.04.87-2.34 0-4.32-1.58-5.02-3.7H.95v2.32A9 9 0 009 18z" fill="#34A853" />
          <path d="M3.98 10.73a5.41 5.41 0 010-3.46V4.96H.95a9 9 0 000 8.08l3.03-2.31z" fill="#FBBC05" />
          <path d="M9 3.58c1.32 0 2.5.45 3.44 1.35l2.58-2.58A9 9 0 00.95 4.96l3.03 2.3C4.68 5.16 6.66 3.58 9 3.58z" fill="#EA4335" />
        </svg>
        Continue with Google
      </Button>
    </>
  )
}
