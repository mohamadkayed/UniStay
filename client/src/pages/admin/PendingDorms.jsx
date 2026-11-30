import { useState } from 'react'
import { useLocation } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getPendingListings } from '../../services/adminService'
import PendingDormRow from './moderation/PendingDormRow'
import { t } from '../../utils/i18n'

// Screen 33: the listings waiting for a decision, oldest first (first come, first served).
// Clicking one opens the review page (ModerationReview).
function PendingDorms() {
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useFetch(() => getPendingListings({ page }), [page])
  // The review page sends a message here after the last decision ("The queue is empty")
  const successMessage = useLocation().state?.successMessage

  let content
  if (isLoading && !data) content = <div className="py-24"><Loader size={32} label={t('Loading the queue')} /></div>
  else if (error) {
    content = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  } else if (data.listings.length === 0) {
    content = <EmptyState title={t('The queue is empty')} message={t('When an owner submits a listing, it shows up here.')} />
  } else {
    content = (
      <>
        <p className="text-sm text-neutral-500">{t('{0} waiting · oldest first', [data.total])}</p>
        <ul className="space-y-3">
          {data.listings.map((listing) => <PendingDormRow key={listing._id} listing={listing} />)}
        </ul>
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('Moderation queue')}</h1>
          <p className="mt-2 text-neutral-600">{t('Listings waiting for review. Students only see a listing after you approve it.')}</p>
        </div>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        <section aria-label={t('Listings waiting for review')} className="space-y-3">{content}</section>
      </div>
    </DashboardLayout>
  )
}

export default PendingDorms
