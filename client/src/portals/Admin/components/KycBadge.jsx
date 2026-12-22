const LABELS = {
  approved: ['✓', 'ID approved', 'bg-success/10 text-success'],
  pending: ['◷', 'ID not checked', 'bg-warning/10 text-warning'],
  resubmit_requested: ['!', 'ID changes needed', 'bg-warning/10 text-warning'],
  rejected: ['!', 'ID rejected', 'bg-danger/10 text-danger'],
}

export default function KycBadge({ status }) {
  const [icon, label, style] = LABELS[status] || LABELS.pending
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${style}`}>
      <span aria-hidden="true">{icon}</span>{label}
    </span>
  )
}
