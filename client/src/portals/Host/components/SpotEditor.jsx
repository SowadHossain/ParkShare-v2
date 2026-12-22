import Field, { TextArea } from '../../../components/UI/Field.jsx'
import { SIZES } from '../../../utils/format.js'

export default function SpotEditor({ form, onChange }) {
  const field = name => ({ value: form[name], onChange: e => onChange({ [name]: e.target.value }) })
  const alwaysOpen = !form.availableFrom && !form.availableTo

  return (
    <>
      <Field label="Title" required maxLength={160} placeholder="Covered driveway near Gulshan 2 circle" {...field('title')} />
      <div role="group" aria-labelledby="size-label">
        <div id="size-label" className="mb-1.5 text-sm font-semibold">Largest vehicle that fits</div>
        <div className="grid grid-cols-4 gap-2">
          {SIZES.map(([value, label]) => (
            <button key={value} type="button" aria-pressed={form.vehicleSize === value} onClick={() => onChange({ vehicleSize: value })}
              className={`min-h-[48px] rounded-control border text-sm font-semibold ${
                form.vehicleSize === value ? 'bg-ink text-paper border-ink' : 'bg-white border-ink/50 hover:border-ink'
              }`}>
              {label}
            </button>
          ))}
        </div>
      </div>
      <div>
        <label className="mb-3 min-h-[44px] flex items-center gap-3 text-sm font-semibold">
          <input type="checkbox" checked={alwaysOpen} className="w-5 h-5 accent-ink"
            onChange={e => onChange(e.target.checked ? { availableFrom: '', availableTo: '' } : { availableFrom: '09:00', availableTo: '17:00' })} />
          Open day and night
        </label>
        {!alwaysOpen && (
          <div className="grid grid-cols-2 gap-3">
            <Field label="Opens" type="time" step={900} required {...field('availableFrom')} />
            <Field label="Closes" type="time" step={900} required {...field('availableTo')} />
          </div>
        )}
      </div>
      <TextArea label="Description (optional)" rows={3} placeholder="How to find it, and what drivers should know." {...field('description')} />
      <TextArea label="House rules (optional)" rows={3} placeholder="Quiet after 9 pm. Keep the gate closed." {...field('rules')} />
    </>
  )
}
