export default function Stepper({ steps, current }) {
  return (
    <ol aria-label="Progress" className="flex items-center gap-1.5">
      {steps.map((step, i) => (
        <li key={step} aria-current={i === current ? 'step' : undefined}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-semibold ${
            i === current ? 'bg-ink text-paper' : i < current ? 'bg-paper2 text-ink' : 'text-muted'
          }`}>
          <span className="font-mono text-xs">{i < current ? '✓' : i + 1}</span>
          <span className={i === current ? '' : 'sr-only sm:not-sr-only'}>{step}</span>
        </li>
      ))}
    </ol>
  )
}
