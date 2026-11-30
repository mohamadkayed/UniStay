import { Link } from 'react-router-dom'
import { EyeOff, MessageSquareReply, RotateCcw } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import StarRating from '../../../components/ui/StarRating'
import { formatShortDate } from '../../../utils/formatDate'
import { t } from '../../../utils/i18n'

// One review as the admin sees it: everything, including the owner's reply and why it was hidden.
// isRestoring: this card's Restore button shows the spinner.
function AdminReviewCard({ review, onHide, onRestore, isRestoring }) {
  const isHidden = review.status === 'hidden'

  return (
    <li className={`space-y-3 rounded-xl border bg-white p-5 ${isHidden ? 'border-dashed border-neutral-300' : 'border-neutral-200'}`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <StarRating value={review.overall} size={16} />
            {isHidden && <Badge variant="danger">{t('Hidden')}</Badge>}
          </div>
          <p className="text-sm text-neutral-600">
            <span className="font-semibold text-neutral-900">{review.student.fullName}</span> {t('on ')}
            <Link to={`/admin/moderation/${review.listing._id}`} className="font-semibold text-neutral-900 underline-offset-2 hover:underline">{review.listing.title}</Link>
            {' · '}{formatShortDate(review.createdAt)}
          </p>
        </div>
        {isHidden ? (
          <Button variant="secondary" onClick={() => onRestore(review)} isLoading={isRestoring}>
            {!isRestoring && <RotateCcw size={16} aria-hidden="true" />}{t('Restore')}<span className="sr-only"> {t('the review by {0}', [review.student.fullName])}</span>
          </Button>
        ) : (
          <Button variant="ghost" onClick={() => onHide(review)}>
            <EyeOff size={16} aria-hidden="true" />{t('Hide')}<span className="sr-only"> {t('the review by {0}', [review.student.fullName])}</span>
          </Button>
        )}
      </div>

      <p className={`whitespace-pre-line ${isHidden ? 'text-neutral-500' : ''}`}>{review.comment || <span className="text-neutral-400">{t('No comment, only stars.')}</span>}</p>

      {review.ownerReply && (
        <div className="rounded-lg bg-neutral-50 p-3 text-sm">
          <p className="flex items-center gap-1.5 font-semibold"><MessageSquareReply size={15} aria-hidden="true" />{t('Owner\'s reply')}</p>
          <p className="mt-1 text-neutral-700">{review.ownerReply.text}</p>
        </div>
      )}

      {isHidden && (
        <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">
         {t('Hidden')}{review.hiddenAt && ` on ${formatShortDate(review.hiddenAt)}`}: {review.hiddenReason}
        </p>
      )}
    </li>
  )
}

export default AdminReviewCard
