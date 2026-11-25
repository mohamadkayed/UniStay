import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import Select from '../../components/ui/Select'
import Tabs from '../../components/ui/Tabs'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getAdminReviews, setReviewVisibility } from '../../services/adminService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import AdminReviewCard from './reviews/AdminReviewCard'
import HideReviewModal from './reviews/HideReviewModal'

const VISIBILITY_TABS = [{ value: 'all', label: 'All' }, { value: 'hidden', label: 'Hidden' }]
const LOW_RATING = 2 // "Low ratings" = 2 stars or less

// Screen 36: every review, newest first. The admin hides the ones that break the rules (and can restore them).
// The filters live in the URL (?show=hidden&low=1&listing=...), so a refresh keeps them.
function ReviewModeration() {
  const [searchParams, setSearchParams] = useSearchParams()
  const show = searchParams.get('show') || 'all'
  const isLowOnly = searchParams.get('low') === '1'
  const listingId = searchParams.get('listing') || ''
  const page = Number(searchParams.get('page')) || 1
  const filters = { visibility: show === 'hidden' ? 'hidden' : '', maxRating: isLowOnly ? LOW_RATING : '', listingId, page }
  const { data, isLoading, error, refetch } = useFetch(() => getAdminReviews(filters), [show, isLowOnly, listingId, page])

  const [hidingReview, setHidingReview] = useState(null) // the review in the Hide modal
  const [restoringId, setRestoringId] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // A new filter starts again at page 1
  const changeFilters = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next)
  }

  const showResult = (message) => {
    setHidingReview(null)
    setErrorMessage('')
    setSuccessMessage(message)
    refetch()
  }

  // Restoring needs no reason, so it happens right away (no modal)
  const handleRestore = async (review) => {
    setSuccessMessage('')
    setErrorMessage('')
    setRestoringId(review._id)
    try {
      await setReviewVisibility(review._id, false)
      showResult(`${review.student.fullName}'s review is visible again and counts in the rating.`)
    } catch (restoreError) {
      setErrorMessage(getErrorMessage(restoreError, 'Could not restore the review. Please try again.'))
    } finally {
      setRestoringId('')
    }
  }

  let content
  if (isLoading && !data) content = <div className="py-24"><Loader size={32} label="Loading reviews" /></div>
  else if (error) {
    content = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
      </Alert>
    )
  } else if (data.reviews.length === 0) {
    content = <EmptyState title="No reviews here" message={show === 'hidden' ? 'No hidden reviews match these filters.' : 'No reviews match these filters.'} />
  } else {
    content = (
      <>
        <p className="text-sm text-neutral-500">{data.total} {data.total === 1 ? 'review' : 'reviews'} · newest first</p>
        <ul className="space-y-4">
          {data.reviews.map((review) => (
            <AdminReviewCard key={review._id} review={review} onHide={setHidingReview} onRestore={handleRestore} isRestoring={restoringId === review._id} />
          ))}
        </ul>
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={(newPage) => changeFilters({ page: String(newPage) })} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Reviews</h1>
          <p className="mt-2 text-neutral-600">Hide reviews with offensive language, fake content or personal information. A hidden review stops counting in the rating.</p>
        </div>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}

        <div className="flex flex-wrap items-end gap-4">
          <Tabs label="Which reviews" tabs={VISIBILITY_TABS} activeTab={show} onChange={(value) => changeFilters({ show: value === 'hidden' ? 'hidden' : '' })} />
          <label className="flex h-11 cursor-pointer items-center gap-2 text-sm font-medium">
            <input type="checkbox" checked={isLowOnly} onChange={(event) => changeFilters({ low: event.target.checked ? '1' : '' })} className="h-4 w-4 accent-black" />
            Low ratings (≤ {LOW_RATING}★)
          </label>
          <Select id="reviewListing" label="Listing" placeholder="All listings" value={listingId} className="w-full sm:ml-auto sm:w-64"
            options={(data?.listingOptions || []).map((listing) => ({ value: listing._id, label: listing.title }))}
            onChange={(event) => changeFilters({ listing: event.target.value })} />
        </div>

        <section aria-label="Reviews" className="space-y-4">{content}</section>
      </div>

      {hidingReview && <HideReviewModal key={hidingReview._id} review={hidingReview} onClose={() => setHidingReview(null)} onDone={showResult} />}
    </DashboardLayout>
  )
}

export default ReviewModeration
