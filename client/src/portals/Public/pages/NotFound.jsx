import Button from '../../../components/UI/Button.jsx'
import Logo from '../../../components/UI/Logo.jsx'

export default function NotFound() {
  return (
    <main className="min-h-screen bg-paper px-4 md:px-14 py-6 flex flex-col">
      <Logo />
      <div className="my-auto max-w-md">
        <p className="font-mono text-muted">404</p>
        <h1 className="mt-2 text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight">This page doesn’t exist</h1>
        <p className="mt-3 text-muted leading-relaxed">The link may be old or mistyped.</p>
        <Button to="/" className="mt-8">Go to the home page</Button>
      </div>
    </main>
  )
}
