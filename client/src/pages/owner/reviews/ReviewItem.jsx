import { useState } from 'react'
import { Pencil } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import StarRating from '../../../components/ui/StarRating'
import { formatShortDate } from '../../../utils/formatDate'
import ReplyBox from './ReplyBox'
import { t } from '../../../utils/i18n'

// One review in the owner's list: stars, comment, date, and the reply (or a box to write it)
function ReviewItem({ review, onReplySaved }) {
  // A review without a reply shows the box right away; a replied one shows the reply with an Edit button
  const [isEditing, setIsEditing] = useState(false)
  const reply = review.ownerReply

  const handleSaved = (updatedReview) => {
    setIsEditing(false)
    onReplySaved(updatedReview)
  }

  return (
    <li className="rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="font-semibold">{review.student.fullName}</p>
          <p className="truncate text-sm text-neutral-500">{review.listing.title} · {formatShortDate(review.createdAt)}</p>
        </div>
        <div className="flex items-center gap-2">
          {!reply && <Badge variant="warning">{t('Needs reply')}</Badge>}
          <StarRating value={review.overall} size={16} />
        </div>
      </div>

      {review.comment && <p className="mt-3 whitespace-pre-line break-words text-sm text-neutral-700">{review.comment}</p>}

      {reply && !isEditing ? (
        <div className="mt-4 rounded-lg bg-neutral-50 p-4 text-sm">
          <div className="flex items-start justify-between gap-3">
            <p className="font-semibold">{t('Your reply ·')} <span className="font-normal text-neutral-500">{formatShortDate(reply.updatedAt || reply.createdAt)}</span></p>
            <Button variant="ghost" onClick={() => setIsEditing(true)} className="-my-1.5"><Pencil size={14} aria-hidden="true" />{t('Edit')}</Button>
          </div>
          <p className="mt-1 whitespace-pre-line break-words text-neutral-700">{reply.text}</p>
        </div>
      ) : (
        <ReplyBox review={review} onSaved={handleSaved} onCancel={reply ? () => setIsEditing(false) : null} />
      )}
    </li>
  )
}

export default ReviewItem
