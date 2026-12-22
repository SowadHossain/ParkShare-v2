// The wordmark needs at least 120px of width (design/brand/index.html).
export default function Logo({ reverse = false, tag }) {
  return (
    <span className="inline-flex items-center gap-2">
      <img src={reverse ? '/logo-reverse.svg' : '/logo.svg'} alt="ParkShare" width="128" className="flex-shrink-0" />
      {tag && <span className={`font-mono text-xs font-semibold ${reverse ? 'text-lime' : 'text-muted'}`}>{tag}</span>}
    </span>
  )
}
