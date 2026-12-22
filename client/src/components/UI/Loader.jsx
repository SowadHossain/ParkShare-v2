const SIZES = { sm: 'w-5 h-5', md: 'w-8 h-8', lg: 'w-12 h-12' }

export default function Loader({ size = 'md' }) {
  return (
    <div role="status" className="flex items-center justify-center min-h-[160px]">
      <div className={`${SIZES[size]} border-2 border-ink/15 border-t-ink rounded-full animate-spin`} />
      <span className="sr-only">Loading</span>
    </div>
  )
}
