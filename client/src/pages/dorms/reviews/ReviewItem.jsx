import StarRating from '../../../components/ui/StarRating'
import { formatShortDate } from '../../../utils/formatDate'

function ReviewItem({ review }) {
  return (
    <li className="rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <p className="font-semibold">{review.student.fullName}</p>
          <p className="text-sm text-neutral-500">{formatShortDate(review.createdAt)}</p>
        </div>
        <StarRating value={review.overall} size={16} />
      </div>
      <p className="mt-3 break-words text-sm text-neutral-700">{review.comment}</p>
      {review.ownerReply && (
        <div className="mt-3 rounded-lg bg-neutral-50 p-3 text-sm">
          <p className="font-semibold">Owner&apos;s reply</p>
          <p className="mt-1 text-neutral-700">{review.ownerReply.text}</p>
        </div>
      )}
    </li>
  )
}

export default ReviewItem
