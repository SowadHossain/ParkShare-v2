import Page from '../../../components/UI/Page.jsx'
import Button from '../../../components/UI/Button.jsx'
import Stepper from '../../../components/UI/Stepper.jsx'

const STEPS = ['Location', 'Details', 'Price', 'Review']

export default function WizardStep({ step, title, intro, children }) {
  return (
    <>
      <div className="px-4 md:px-8 py-3 border-b border-ink/10 flex items-center justify-between gap-3">
        <Stepper steps={STEPS} current={step} />
        <Button variant="ghost" to="/host/spots" className="!px-2">Save and exit</Button>
      </div>
      <Page title={title} intro={intro} width={step === 0 ? 'text' : 'narrow'}>{children}</Page>
    </>
  )
}
