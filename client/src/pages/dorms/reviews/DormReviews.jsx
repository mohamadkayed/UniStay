import { useState } from 'react'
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
import { getErrorMessage } from '../../../utils/getErrorMessage'
import ReviewItem from './ReviewItem'
import { plural, t } from '../../../utils/i18n'

// The reviews section of the dorm page: the averages, the reviews 5 at a time, and the "Write a review" button
function DormReviews({ dormId }) {
  const { user } = useAuth()
  const isStudent = user?.role === ROLES.STUDENT
  // Page 1 comes with the averages of ALL the reviews (calculated by the server)
  const { data, isLoading, error, refetch } = useFetch(() => getReviews(dormId), [dormId])
  // Only "do I have an accepted request for this dorm?": one item is enough to know
  const { data: accepted } = useFetch(() => (isStudent ? getMyRequests({ status: 'accepted', listingId: dormId, limit: 1 }) : Promise.resolve(null)), [isStudent, dormId])
  // The pages loaded with "Show more" are added under page 1
  const [morePages, setMorePages] = useState([])
  const [isLoadingMore, setIsLoadingMore] = useState(false)
  const [moreError, setMoreError] = useState('')

  if (isLoading) return <section><h2 className="text-xl font-bold">{t('Reviews')}</h2><div className="py-10"><Loader label={t('Loading reviews')} /></div></section>

  if (error) {
    return (
      <section>
        <h2 className="text-xl font-bold">{t('Reviews')}</h2>
        <Alert type="error" className="mt-3">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </section>
    )
  }

  const reviews = [...data.reviews, ...morePages.flatMap((page) => page.reviews)]
  const lastPage = morePages.at(-1) || data
  const { averages } = data

  // The same two rules as the backend: an accepted request for this dorm, and no review yet.
  // The button is only a help: the backend still checks when the review is sent.
  const hasReviewed = reviews.some((review) => review.student._id === user?._id)
  const canReview = isStudent && accepted?.total > 0 && !hasReviewed

  const handleShowMore = async () => {
    setMoreError('')
    setIsLoadingMore(true)
    try {
      const nextPage = await getReviews(dormId, lastPage.page + 1)
      setMorePages([...morePages, nextPage])
    } catch (loadError) {
      setMoreError(getErrorMessage(loadError, t('Could not load more reviews.')))
    } finally {
      setIsLoadingMore(false)
    }
  }

  return (
    <section>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('Reviews')}</h2>
        {canReview && <Link to={`/dorms/${dormId}/review`} className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Write a review')}</Link>}
      </div>

      {data.total === 0 ? (
        <div className="mt-4"><EmptyState title={t('No reviews yet')} message={t('Students who lived here can share their experience.')} /></div>
      ) : (
        <>
          <div className="mt-4 grid gap-6 rounded-xl border border-neutral-200 bg-white p-5 sm:grid-cols-[auto_1fr]">
            <div>
              <p className="text-4xl font-extrabold tracking-tight">{averages.average}</p>
              <StarRating value={averages.average} size={16} />
              <p className="mt-1 text-sm text-neutral-500">{plural(data.total, '1 review', '{0} reviews')}</p>
            </div>
            <dl className="grid gap-2 text-sm sm:grid-cols-2 sm:gap-x-6">
              {REVIEW_CATEGORIES.map((category) => {
                const average = averages[category.value]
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

          {moreError && <Alert type="error" className="mt-3">{moreError}</Alert>}
          {/* More pages on the server: load the next 5 under these ones */}
          {lastPage.page < lastPage.pages && (
            <div className="mt-4 text-center">
              <Button variant="secondary" onClick={handleShowMore} isLoading={isLoadingMore}>
               {t('Show more reviews ({0} left)', [data.total - reviews.length])}
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

export default DormReviews
