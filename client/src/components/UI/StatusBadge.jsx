const OK = 'bg-success/10 text-success'
const WAIT = 'bg-warning/10 text-warning'
const BAD = 'bg-danger/10 text-danger'
const NEUTRAL = 'bg-paper2 text-ink'

// Approval and payment are separate steps, so "approved" never reads as confirmed.
const STATUS = {
  pending:   ['◷', 'Awaiting approval', WAIT],
  approved:  ['◷', 'Approved, unpaid', WAIT],
  paid:      ['✓', 'Paid', OK],
  active:    ['●', 'Active now', OK],
  completed: ['✓', 'Completed', NEUTRAL],
  rejected:  ['!', 'Declined', BAD],
  cancelled: ['×', 'Cancelled', BAD],
  refunded:  ['↩', 'Refunded', NEUTRAL],
}

export default function StatusBadge({ status }) {
  const [icon, label, style] = STATUS[status] || ['•', status, NEUTRAL]
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold whitespace-nowrap ${style}`}>
      <span aria-hidden="true">{icon}</span>
      {label}
    </span>
  )
}
