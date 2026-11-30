import { useState } from 'react'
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
import { getOwnerReviews } from '../../services/ownerService'
import ReviewItem from './reviews/ReviewItem'
import ReviewSummary from './reviews/ReviewSummary'
import { t } from '../../utils/i18n'

const ALL = 'all'
const NEEDS_REPLY = 'false' // the server's "replied" filter: false = not replied yet
const REPLIED = 'true'

// /owner/reviews: what students said about my listings, and my replies
function OwnerReviews() {
  const [listingFilter, setListingFilter] = useState(ALL)
  const [replyFilter, setReplyFilter] = useState(ALL)
  const [page, setPage] = useState(1)
  // One page (10) from the server. summary, counts and listings cover ALL my reviews, so they don't change with the page.
  const { data, isLoading, error, refetch } = useFetch(
    () => getOwnerReviews({ listingId: listingFilter === ALL ? undefined : listingFilter, replied: replyFilter === ALL ? undefined : replyFilter, page }),
    [listingFilter, replyFilter, page],
  )
  const [savedReviews, setSavedReviews] = useState({}) // id → the review with its new reply, without reloading

  if (isLoading && !data) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading your reviews')} /></div></DashboardLayout>
  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error"><p>{error}</p><Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button></Alert>
      </DashboardLayout>
    )
  }

  const { counts, summary, listings, pages } = data
  const reviews = data.reviews.map((review) => savedReviews[review._id] || review)
  const tabs = [
    { value: ALL, label: t('All'), count: counts.all },
    { value: NEEDS_REPLY, label: t('Needs reply'), count: counts.needsReply },
    { value: REPLIED, label: t('Replied'), count: counts.replied },
  ]
  // A new filter starts at page 1
  const changeReply = (value) => { setReplyFilter(value); setPage(1) }
  const changeListing = (event) => { setListingFilter(event.target.value); setPage(1) }
  // A first reply moves the review from "Needs reply" to "Replied": reload, so the counts follow
  const handleReplySaved = (updated) => {
    setSavedReviews({ ...savedReviews, [updated._id]: updated })
    refetch()
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Reviews')}</h1>
          <p className="mt-2 text-neutral-600">{t('What students say about your places. A short, polite reply builds trust.')}</p>
        </div>

        {listings.length === 0 ? (
          <EmptyState title={t('No reviews yet')} message={t('Students can review a listing after you accept their request.')} />
        ) : (
          <>
            {/* The summary follows the listing filter, so the owner can compare listings */}
            <ReviewSummary summary={summary} />

            <div className="flex flex-wrap items-end justify-between gap-4">
              <Tabs label={t('Reply status')} tabs={tabs} activeTab={replyFilter} onChange={changeReply} />
              <div className="w-full sm:w-64">
                <Select id="listingFilter" label={t('Listing')} placeholder={null}
                  options={[{ value: ALL, label: t('All listings') }, ...listings.map((listing) => ({ value: listing._id, label: listing.title }))]}
                  value={listingFilter} onChange={changeListing} />
              </div>
            </div>

            {reviews.length === 0 ? (
              <EmptyState title={t('Nothing here')} message={replyFilter === NEEDS_REPLY ? t('You replied to every review. Nice work!') : t('No reviews match these filters.')} />
            ) : (
              <ul className="space-y-4">
                {reviews.map((review) => <ReviewItem key={review._id} review={review} onReplySaved={handleReplySaved} />)}
              </ul>
            )}

            <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default OwnerReviews
