const VARIANTS = {
  primary: 'bg-lime text-ink border-ink hover:bg-lime/80',
  dark: 'bg-ink text-paper border-ink hover:bg-ink/90',
  secondary: 'bg-white text-ink border-ink/50 hover:bg-paper2',
  danger: 'bg-danger text-white border-danger hover:bg-danger/90',
  ghost: 'text-muted border-transparent hover:text-ink',
}

// One primary (lime) button per decision; everything beside it is secondary.
export default function Button({ children, variant = 'primary', type = 'button', className = '', fullWidth = false, ...props }) {
  return (
    <button
      type={type}
      className={`inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-2.5 rounded-control border font-semibold text-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${VARIANTS[variant]} ${fullWidth ? 'w-full' : ''} ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}
