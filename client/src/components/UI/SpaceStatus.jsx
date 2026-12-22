export default function SpaceStatus({ active }) {
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${active ? 'bg-success/10 text-success' : 'bg-paper2 text-ink'}`}>
      <span aria-hidden="true">{active ? '✓' : '‖'}</span>
      {active ? 'Taking bookings' : 'Paused'}
    </span>
  )
}
