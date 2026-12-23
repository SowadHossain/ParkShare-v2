import { useId } from 'react'

function Choice({ active, onClick, className = '', children }) {
  return (
    <button type="button" aria-pressed={active} onClick={onClick}
      className={`min-h-[44px] px-3 rounded-control text-sm font-semibold border transition-colors ${
        active ? 'bg-ink text-paper border-ink' : 'bg-white text-ink border-ink/50 hover:border-ink'
      } ${className}`}>
      {children}
    </button>
  )
}

const SIZES = [['', 'Any'], ['sedan', 'Sedan'], ['suv', 'SUV'], ['van', 'Van'], ['truck', 'Truck']]

export default function FilterPanel({ filters, onChange }) {
  const id = useId() // mounted twice: phone and desktop layouts
  const set = (key, val) => onChange({ ...filters, [key]: val })
  const price = filters.maxPrice >= 1000 ? '৳1000+' : `৳${filters.maxPrice}`

  return (
    <div className="flex flex-col gap-6">
      <div>
        <label htmlFor={id} className="text-sm font-semibold block mb-1">Maximum price per hour</label>
        <div className="font-mono text-xl font-bold">{price}</div>
        <input id={id} type="range" min={100} max={1000} step={50}
          value={filters.maxPrice}
          aria-valuetext={price}
          onChange={e => set('maxPrice', parseInt(e.target.value))}
          className="w-full h-11 accent-ink" />
      </div>

      <div role="group" aria-labelledby={`${id}-size`}>
        <div id={`${id}-size`} className="text-sm font-semibold mb-2">Vehicle size</div>
        <div className="flex flex-wrap gap-2">
          {SIZES.map(([value, label]) => (
            <Choice key={label} active={filters.vehicleSize === value} onClick={() => set('vehicleSize', value)}>{label}</Choice>
          ))}
        </div>
      </div>

      <div role="group" aria-labelledby={`${id}-rating`}>
        <div id={`${id}-rating`} className="text-sm font-semibold mb-2">Minimum rating</div>
        <div className="grid grid-cols-2 gap-2">
          {[0, 3, 4, 5].map(r => (
            <Choice key={r} active={filters.minRating === r} onClick={() => set('minRating', r)}>
              {r === 0 ? 'Any' : r === 5 ? '★ 5' : `★ ${r}+`}
            </Choice>
          ))}
        </div>
      </div>
    </div>
  )
}
