import Button from '../../../components/UI/Button.jsx'

export default function About() {
  return (
    <div className="max-w-2xl mx-auto px-4 py-12 md:py-20">
      <h1 className="text-[40px] leading-[44px] md:text-6xl font-bold tracking-tight">Empty driveways, put to use.</h1>
      <div className="mt-8 space-y-5 text-lg text-muted leading-relaxed">
        <p>Driveways across Dhaka sit empty for much of the day while drivers circle the block. ParkShare connects the two, by the hour.</p>
        <p>Hosts set their hours and price, then approve each request. Drivers see the full cost before they ask to book, and pay once the host says yes.</p>
      </div>
      <Button to="/register" className="mt-8">Create an account</Button>
      <div className="mt-14 pt-6 border-t border-ink">
        <h2 className="text-xl font-bold">Who built it</h2>
        <p className="mt-2 text-muted">Tawsif Ahmed and Sowad Hossain, Group 05. Made for CSE482 Lab at North South University.</p>
      </div>
    </div>
  )
}
