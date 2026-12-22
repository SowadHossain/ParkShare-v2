import { useNavigate } from 'react-router-dom'
import { MIN_PRICE, useDraft } from '../listingDraft.js'
import { hostShare, taka } from '../../../utils/format.js'
import WizardStep from '../components/WizardStep.jsx'
import { Details, Panel } from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Field from '../../../components/UI/Field.jsx'

const SUGGESTED = [80, 100, 150, 200, 300]

export default function AddSpotPricing() {
  const navigate = useNavigate()
  const { draft, update } = useDraft()
  const example = 3 * (draft.hourlyPrice || 0)

  return (
    <WizardStep step={2} title="Set your price" intro="You can change it later. Existing bookings keep the price they were made at.">
      <form onSubmit={e => { e.preventDefault(); navigate('/host/spots/new/review') }} className="flex flex-col gap-5">
        <Field label="Price per hour (৳)" type="number" inputMode="numeric" required min={MIN_PRICE} max={5000} step={1}
          className="font-mono" hint={`At least ৳${MIN_PRICE}, the smallest amount a card can pay.`}
          value={draft.hourlyPrice || ''} onChange={e => update({ hourlyPrice: Number(e.target.value) })} />
        <div role="group" aria-label="Suggested prices" className="flex flex-wrap gap-2">
          {SUGGESTED.map(p => (
            <button key={p} type="button" aria-pressed={draft.hourlyPrice === p} onClick={() => update({ hourlyPrice: p })}
              className={`min-h-[44px] px-4 rounded-control border font-mono text-sm font-bold ${
                draft.hourlyPrice === p ? 'bg-ink text-paper border-ink' : 'bg-white border-ink/50 hover:border-ink'
              }`}>
              ৳{p}
            </button>
          ))}
        </div>
        <Panel title="For a 3-hour booking">
          <Details rows={[
            ['Driver pays', taka(example), true],
            ['ParkShare fee (15%)', taka(example - hostShare(example)), true],
          ]} total={['You keep', taka(hostShare(example))]} />
        </Panel>
        <div className="flex gap-3">
          <Button variant="secondary" to="/host/spots/new/details">Back</Button>
          <Button type="submit" className="flex-1">Continue</Button>
        </div>
      </form>
    </WizardStep>
  )
}
