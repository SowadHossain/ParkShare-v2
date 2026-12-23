export default function Tabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1 bg-paper2 rounded-control p-1 overflow-x-auto">
      {tabs.map(tab => (
        <button
          key={tab.id}
          type="button"
          aria-pressed={active === tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-shrink-0 min-h-[44px] px-2 sm:px-4 rounded-[7px] text-sm font-semibold transition-colors whitespace-nowrap ${
            active === tab.id ? 'bg-ink text-paper' : 'text-muted hover:text-ink'
          }`}
        >
          {tab.label}
          {tab.count !== undefined && <span className="ml-1 sm:ml-1.5 font-mono text-xs">{tab.count}</span>}
        </button>
      ))}
    </div>
  )
}
