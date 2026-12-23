import { useState } from 'react'
import useApi from '../../../utils/useApi.js'
import { date } from '../../../utils/format.js'
import DeleteDialog from '../components/DeleteDialog.jsx'
import List, { deleteButton, Row } from '../components/List.jsx'
import Page from '../../../components/UI/Page.jsx'
import Loader from '../../../components/UI/Loader.jsx'
import LoadError from '../../../components/UI/LoadError.jsx'
import EmptyState from '../../../components/UI/EmptyState.jsx'
import StarRating from '../../../components/UI/StarRating.jsx'

export default function ModerationReviews() {
  const { data: reviews, setData, loading, error, reload } = useApi('/reviews')
  const [target, setTarget] = useState(null)

  return (
    <Page title="Reviews" width="wide">
      {loading ? <Loader />
        : error ? <LoadError status={error} what="reviews" onRetry={reload} />
        : reviews.length === 0 ? <EmptyState icon="★" title="No reviews yet" message="Reviews appear here after completed bookings." />
        : (
          <List>
            {reviews.map(r => (
              <Row key={r.id} actions={(
                <button type="button" onClick={() => setTarget(r)} aria-label={`Delete review by ${r.reviewer_name}`} className={deleteButton}>Delete</button>
              )}>
                <StarRating value={r.rating} size="sm" />
                <p className={`mt-1 leading-relaxed break-words ${r.comment ? '' : 'text-muted'}`}>{r.comment || 'No comment'}</p>
                <p className="mt-1 text-sm text-muted">
                  {r.reviewer_name} about {r.reviewee_name}, {r.spot_title}, {date(r.created_at)}
                </p>
              </Row>
            ))}
          </List>
        )}
      {target && (
        <DeleteDialog path={`/reviews/${target.id}`} title="Delete this review?" message={`${target.reviewer_name}’s review of ${target.reviewee_name} will no longer count towards their rating.`}
          onClose={() => setTarget(null)} onDeleted={() => { setData(list => list.filter(r => r.id !== target.id)); setTarget(null) }} />
      )}
    </Page>
  )
}
