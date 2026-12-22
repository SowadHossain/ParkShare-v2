export default function Stat({ label, value, note, dark = false }) {
  return (
    <div className={`p-4 md:p-5 border rounded-panel min-w-0 ${dark ? 'bg-ink text-paper border-ink' : 'bg-white border-ink/20'}`}>
      <div className={`text-sm font-medium ${dark ? 'text-paper/80' : 'text-muted'}`}>{label}</div>
      <div className="mt-1 font-mono text-2xl md:text-3xl font-bold break-words">{value}</div>
      {note && <div className={`mt-1 text-sm ${dark ? 'text-paper/70' : 'text-muted'}`}>{note}</div>}
    </div>
  )
}
