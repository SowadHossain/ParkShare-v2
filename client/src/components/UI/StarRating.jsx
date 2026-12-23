const SIZES = { sm: 'text-lg', md: 'text-2xl', lg: 'text-3xl' }
const STARS = [1, 2, 3, 4, 5]
const tone = on => (on ? 'text-ink' : 'text-ink/20')

export default function StarRating({ value = 0, onChange, size = 'md' }) {
  if (!onChange) {
    return (
      <div role="img" aria-label={`${value} out of 5 stars`} className={`flex gap-1 leading-none ${SIZES[size]}`}>
        {STARS.map(star => <span key={star} className={tone(star <= value)}>★</span>)}
      </div>
    )
  }
  return (
    <div className="flex" role="group" aria-label="Star rating">
      {STARS.map(star => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          aria-pressed={star === value}
          aria-label={`${star} star${star > 1 ? 's' : ''}`}
          className={`w-11 h-11 leading-none hover:text-ink ${SIZES[size]} ${tone(star <= value)}`}
        >
          ★
        </button>
      ))}
    </div>
  )
}
