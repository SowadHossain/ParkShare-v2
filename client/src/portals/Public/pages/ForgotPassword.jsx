import Button from '../../../components/UI/Button.jsx'

// The server has no reset endpoint yet, so this page must not claim an email was sent.
export default function ForgotPassword() {
  return (
    <div className="max-w-md mx-auto px-4 py-10 md:py-16">
      <h1 className="text-[32px] leading-9 md:text-[40px] md:leading-[44px] font-bold tracking-tight">Password reset isn’t available yet</h1>
      <p className="mt-3 text-muted leading-relaxed">
        We can’t send reset links at the moment. If you signed up with Google, you can still sign in with Google.
      </p>
      <Button to="/login" className="mt-8">Back to sign in</Button>
    </div>
  )
}
