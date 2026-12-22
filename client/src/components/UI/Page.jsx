import { Link } from 'react-router-dom'

const WIDTHS = { narrow: 'max-w-md', text: 'max-w-2xl', wide: 'max-w-5xl' }

// Frame for signed-in pages: way back, title, an optional action beside it, then the content.
export default function Page({ title, intro, back, action, width = 'text', children }) {
  return (
    <div className={`${WIDTHS[width]} mx-auto px-4 md:px-8 py-6 md:py-10`}>
      {back && (
        <Link to={back[0]} className="mb-3 min-h-[44px] inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <span aria-hidden="true">←</span> {back[1]}
        </Link>
      )}
      <div className="flex flex-wrap items-end justify-between gap-4 mb-6 md:mb-8">
        <div className="min-w-0">
          <h1 className="text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight break-words">{title}</h1>
          {intro && <p className="mt-2 text-muted leading-relaxed max-w-prose">{intro}</p>}
        </div>
        {action}
      </div>
      {children}
    </div>
  )
}

export function Panel({ title, action, className = '', children }) {
  return (
    <section className={`bg-white border border-ink/20 rounded-panel p-5 mb-5 ${className}`}>
      {title && (
        <div className="flex items-center justify-between gap-4 mb-3">
          <h2 className="text-xl font-bold">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  )
}

// Rows are [label, value, mono]. Falsy rows are skipped.
export function Details({ rows, total }) {
  return (
    <dl className="text-sm">
      {rows.filter(Boolean).map(([label, value, mono]) => (
        <div key={label} className="flex justify-between gap-4 py-3 border-t border-ink/10 first:border-t-0">
          <dt className="text-muted flex-shrink-0">{label}</dt>
          <dd className={`text-right min-w-0 break-words ${mono ? 'font-mono' : 'font-medium'}`}>{value}</dd>
        </div>
      ))}
      {total && (
        <div className="flex justify-between items-baseline gap-4 pt-4 border-t border-ink font-bold">
          <dt>{total[0]}</dt>
          <dd className="font-mono text-xl">{total[1]}</dd>
        </div>
      )}
    </dl>
  )
}

const NOTICES = {
  success: ['✓', 'border-success bg-success/10', 'text-success'],
  warning: ['◷', 'border-warning bg-warning/10', 'text-warning'],
  danger: ['!', 'border-danger bg-danger/10', 'text-danger'],
  neutral: ['i', 'border-ink/20 bg-paper2', 'text-ink'],
}

export function Notice({ tone = 'neutral', title, children, action }) {
  const [icon, box, text] = NOTICES[tone]
  return (
    <div role="status" className={`p-4 mb-5 border rounded-panel ${box}`}>
      <div className={`font-semibold ${text}`}><span aria-hidden="true">{icon}</span> {title}</div>
      {children && <div className="mt-1 text-sm leading-relaxed">{children}</div>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  )
}

// Full-page result for finished tasks: paid, cancelled, published, reviewed.
export function Outcome({ tone = 'success', title, message, children }) {
  const failed = tone === 'danger'
  return (
    <div className="max-w-md mx-auto px-4 py-12 md:py-20">
      <div aria-hidden="true" className={`w-14 h-14 rounded-panel flex items-center justify-center text-2xl font-bold mb-6 ${
        failed ? 'bg-danger text-white' : 'bg-lime border border-ink'
      }`}>
        {failed ? '!' : '✓'}
      </div>
      <h1 className="text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight">{title}</h1>
      {message && <p className="mt-3 text-muted leading-relaxed">{message}</p>}
      <div className="mt-8 flex flex-col gap-3">{children}</div>
    </div>
  )
}
