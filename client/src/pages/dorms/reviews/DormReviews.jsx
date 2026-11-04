import { Link } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import Loader from '../../../components/ui/Loader'
import StarRating from '../../../components/ui/StarRating'
import useAuth from '../../../hooks/useAuth'
import useFetch from '../../../hooks/useFetch'
import { getMyRequests } from '../../../services/requestService'
import { getReviews } from '../../../services/reviewService'
import { REVIEW_CATEGORIES, ROLES } from '../../../utils/constants'
import ReviewItem from './ReviewItem'

// The average of the numbers that exist. A category the student skipped doesn't count as 0.
function getAverage(numbers) {
  const rated = numbers.filter(Boolean)
  if (rated.length === 0) return null
  const total = rated.reduce((sum, number) => sum + number, 0)
  return Math.round((total / rated.length) * 10) / 10
}

function DormReviews({ dormId }) {
  const { user } = useAuth()
  const isStudent = user?.role === ROLES.STUDENT
  const { data: reviews, isLoading, error, refetch } = useFetch(() => getReviews(dormId), [dormId])
  // Anyone can read reviews, but only a student has requests, so nobody else asks for them
  const { data: requests } = useFetch(() => (isStudent ? getMyRequests() : Promise.resolve([])), [isStudent])

  if (isLoading) return <section><h2 className="text-xl font-bold">Reviews</h2><div className="py-10"><Loader label="Loading reviews" /></div></section>

  if (error) {
    return (
      <section>
        <h2 className="text-xl font-bold">Reviews</h2>
        <Alert type="error" className="mt-3">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
        </Alert>
      </section>
    )
  }

  // The same two rules as the backend: an accepted request for this dorm, and no review yet.
  // The button is only a help: the backend still checks when the review is sent.
  const hasAcceptedRequest = (requests || []).some((request) => request.dorm._id === dormId && request.status === 'accepted')
  const hasReviewed = reviews.some((review) => review.student._id === user?._id)
  const canReview = isStudent && hasAcceptedRequest && !hasReviewed

  const averageRating = getAverage(reviews.map((review) => review.overall))

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">Reviews</h2>
        {canReview && <Link to={`/dorms/${dormId}/review`} className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">Write a review</Link>}
      </div>

      {reviews.length === 0 ? (
        <div className="mt-4"><EmptyState title="No reviews yet" message="Students who lived here can share their experience." /></div>
      ) : (
        <>
          <div className="mt-4 grid gap-6 rounded-xl border border-neutral-200 bg-white p-5 sm:grid-cols-[auto_1fr]">
            <div>
              <p className="text-4xl font-extrabold tracking-tight">{averageRating}</p>
              <StarRating value={averageRating} size={16} />
              <p className="mt-1 text-sm text-neutral-500">{reviews.length} {reviews.length === 1 ? 'review' : 'reviews'}</p>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2 sm:gap-x-6">
              {REVIEW_CATEGORIES.map((category) => {
                const average = getAverage(reviews.map((review) => review.ratings[category.value]))
                return (
                  <div key={category.value}>
                    <div className="flex justify-between gap-3">
                      <dt className="text-neutral-600">{category.label}</dt>
                      <dd className="font-semibold">{average ?? '–'}</dd>
                    </div>
                    {/* Grey track with a black bar inside: 5 stars fill it completely */}
                    <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
                      <div className="h-full rounded-full bg-black" style={{ width: `${((average || 0) / 5) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </dl>
          </div>

          <ul className="mt-4 space-y-4">
            {reviews.map((review) => <ReviewItem key={review._id} review={review} />)}
          </ul>
        </>
      )}
    </section>
  )
}

export default DormReviews
