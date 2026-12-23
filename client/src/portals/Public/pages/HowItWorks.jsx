import Button from '../../../components/UI/Button.jsx'

const SECTIONS = [
  {
    title: 'For drivers',
    variant: 'primary',
    steps: [
      ['Create an account', 'Add your ID and licence plate. Our team reviews them before your first booking.'],
      ['Find a space', 'Search near where you’re going. Filter by price, vehicle size and rating.'],
      ['Request your hours', 'Choose a start and end time. You see the total before you send the request.'],
      ['Pay once approved', 'The host accepts or declines. If they accept, pay by card to confirm.'],
      ['Park, then review', 'Use the space for your booked hours and rate it afterwards.'],
    ],
    to: '/register?role=driver',
    cta: 'Find parking',
  },
  {
    title: 'For hosts',
    variant: 'secondary',
    steps: [
      ['Create an account', 'Add your ID. Our team reviews it before you can host.'],
      ['List your driveway', 'Set the location, vehicle size, available hours and hourly price.'],
      ['Approve requests', 'See who wants to park and when. Accept or decline each one.'],
      ['Track your earnings', 'You keep 85% of each booking. ParkShare’s fee is 15%.'],
    ],
    to: '/register?role=host',
    cta: 'List your driveway',
  },
]

export default function HowItWorks() {
  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 py-12 md:py-20">
      <h1 className="text-[40px] leading-[44px] md:text-6xl font-bold tracking-tight">How it works</h1>
      <div className="mt-12 grid md:grid-cols-2 gap-14">
        {SECTIONS.map(({ title, variant, steps, to, cta }) => (
          <section key={title}>
            <h2 className="text-2xl font-bold">{title}</h2>
            <ol className="mt-5">
              {steps.map(([name, detail], i) => (
                <li key={name} className="flex gap-4 py-5 border-t border-ink/20">
                  <span aria-hidden="true" className="font-mono font-bold w-6 flex-shrink-0">{i + 1}</span>
                  <div>
                    <h3 className="font-semibold">{name}</h3>
                    <p className="mt-1 text-muted leading-relaxed">{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
            <Button to={to} variant={variant} className="mt-4">{cta}</Button>
          </section>
        ))}
      </div>
    </div>
  )
}
