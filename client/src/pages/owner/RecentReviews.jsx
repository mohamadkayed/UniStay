import { Link } from 'react-router-dom'
import EmptyState from '../../components/ui/EmptyState'
import StarRating from '../../components/ui/StarRating'
import { formatShortDate } from '../../utils/formatDate'
import { t } from '../../utils/i18n'

const RECENT_COUNT = 3
const REVIEWS_PATH = '/owner/reviews'

// The server sends the newest reviews first
function RecentReviews({ reviews }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('Recent reviews')}</h2>
        <Link to={REVIEWS_PATH} className="text-sm font-semibold text-neutral-600 hover:text-black">{t('View all')}</Link>
      </div>

      {reviews.length === 0 ? (
        <div className="mt-4">
          <EmptyState title={t('No reviews yet')} message={t('Students can review a listing after you accept their request.')} />
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
          {reviews.slice(0, RECENT_COUNT).map((review) => (
            <li key={review._id}>
              <Link to={REVIEWS_PATH} className="block space-y-1.5 p-4 hover:bg-neutral-50">
                <span className="flex items-center justify-between gap-3">
                  <StarRating value={review.overall} size={16} />
                  {/* A review the owner hasn't answered yet is worth pointing out */}
                  {!review.ownerReply && <span className="text-xs font-semibold text-neutral-500">{t('Not replied')}</span>}
                </span>
                <span className="block truncate text-sm font-semibold">{review.student.fullName} · {review.listing.title}</span>
                {review.comment && <span className="line-clamp-2 block text-sm text-neutral-600">{review.comment}</span>}
                <span className="block text-xs text-neutral-500">{formatShortDate(review.createdAt)}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default RecentReviews
