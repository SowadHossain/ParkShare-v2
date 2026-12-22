import StarRating from './StarRating.jsx'
import { date } from '../../utils/format.js'

export default function ReviewList({ reviews }) {
  if (!reviews.length) return <p className="text-sm text-muted">No reviews yet.</p>
  return (
    <ul>
      {reviews.map(r => (
        <li key={r.id} className="py-4 border-t border-ink/10 first:border-t-0 first:pt-0 last:pb-0">
          <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
            <span className="font-semibold">{r.reviewer_name}</span>
            <StarRating value={r.rating} size="sm" />
          </div>
          {r.comment && <p className="mt-1 text-sm leading-relaxed break-words">{r.comment}</p>}
          <div className="mt-1 text-sm text-muted">{date(r.created_at)}</div>
        </li>
      ))}
    </ul>
  )
}
