import { useId, useState } from 'react'

const INPUT = 'w-full min-h-[48px] px-4 bg-white border border-ink/50 rounded-control text-base placeholder:text-muted disabled:bg-paper2 disabled:text-muted'

export default function Field({ label, hint, className = '', type = 'text', ...props }) {
  const id = useId()
  const [show, setShow] = useState(false)
  const isPassword = type === 'password'

  return (
    <div>
      <label htmlFor={id} className="block mb-1.5 text-sm font-semibold">{label}</label>
      <div className="relative">
        <input id={id} type={isPassword && show ? 'text' : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          className={`${INPUT} ${isPassword ? 'pr-20' : ''} ${className}`} {...props} />
        {isPassword && (
          <button type="button" onClick={() => setShow(s => !s)} aria-label={show ? 'Hide password' : 'Show password'}
            className="absolute right-1 inset-y-0 px-3 text-sm font-semibold text-muted hover:text-ink">
            {show ? 'Hide' : 'Show'}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  )
}

export function TextArea({ label, hint, rows = 4, ...props }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block mb-1.5 text-sm font-semibold">{label}</label>
      <textarea id={id} rows={rows} aria-describedby={hint ? `${id}-hint` : undefined}
        className={`${INPUT} py-3 resize-y`} {...props} />
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  )
}

// Options are [value, label] pairs.
export function Select({ label, options, ...props }) {
  const id = useId()
  return (
    <div>
      <label htmlFor={id} className="block mb-1.5 text-sm font-semibold">{label}</label>
      <select id={id} className={INPUT} {...props}>
        {options.map(([value, text]) => <option key={value} value={value}>{text}</option>)}
      </select>
    </div>
  )
}

export function FormError({ children }) {
  if (!children) return null
  return (
    <div role="alert" className="mb-5 p-3 border border-danger bg-danger/10 text-danger rounded-control text-sm font-medium">
      {children}
    </div>
  )
}
