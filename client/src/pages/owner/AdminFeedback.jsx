import { Link, useParams } from 'react-router-dom'
import { Clock, Eye, MessageSquareWarning, Pencil, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getMyListing } from '../../services/ownerService'
import { LISTING_STATUSES } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import FeedbackTimeline from './admin-feedback/FeedbackTimeline'
import { t } from '../../utils/i18n'

const primaryLink = 'inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2'
const secondaryLink = 'inline-flex items-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-black'

// /owner/listings/:id/feedback: what the admin said about this listing, and what to do next
function AdminFeedback() {
  const { id } = useParams()
  const { data: listing, isLoading, error, errorStatus, refetch } = useFetch(() => getMyListing(id), [id])

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading the feedback')} /></div></DashboardLayout>
  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error">
          <p>{errorStatus === 404 ? t('This listing does not exist, or it is not yours.') : error}</p>
          {errorStatus !== 404 && <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>}
        </Alert>
      </DashboardLayout>
    )
  }

  const status = LISTING_STATUSES.find((item) => item.value === listing.status)
  // The newest decision by the admin (not the owner's own "resubmitted" entries). adminFeedback is newest first.
  const latestDecision = listing.adminFeedback.find((entry) => entry.status !== 'resubmitted')
  const isRejected = listing.status === 'rejected'

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <Link to="/owner/listings" className="text-sm font-semibold text-neutral-600 hover:text-black">{t('← My listings')}</Link>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <h1 className="text-3xl font-extrabold tracking-tight">{listing.title}</h1>
            <Badge variant={status?.badge}>{status?.label || listing.status}</Badge>
          </div>
        </div>

        {listing.status === 'pending' ? (
          // Nothing to do while the admin looks at it, so no buttons
          <div className="flex items-start gap-3 rounded-xl border border-neutral-200 bg-white p-5">
            <Clock size={22} className="shrink-0" aria-hidden="true" />
            <div>
              <h2 className="font-bold">{t('Waiting for admin review')}</h2>
              <p className="mt-1 text-sm text-neutral-600">
               {t('Sent {0}. Listings are usually reviewed within 48 hours. You will get a notification with the decision.', [listing.submittedAt ? formatShortDate(listing.submittedAt) : t('recently')])}
              </p>
            </div>
          </div>
        ) : latestDecision ? (
          // The admin's latest message, highlighted: red-tinted when changes are needed
          <div className={`rounded-xl border-2 p-5 ${isRejected ? 'border-red-300 bg-red-50' : 'border-green-300 bg-green-50'}`}>
            <p className="flex items-center gap-2 text-sm font-semibold">
              <MessageSquareWarning size={18} aria-hidden="true" />
              {isRejected ? t('The admin asked for changes') : t('Message from the admin')} · {formatShortDate(latestDecision.createdAt)}
            </p>
            <p className="mt-3 whitespace-pre-line text-neutral-900">{latestDecision.message}</p>
          </div>
        ) : (
          <EmptyState title={t('No feedback yet')} message={t('The admin writes here after reviewing your listing. Submit it from the preview when it is ready.')} />
        )}

        {isRejected && (
          <div className="flex flex-wrap gap-3">
            <Link to={`/owner/listings/${listing._id}/edit`} className={primaryLink}><Pencil size={16} aria-hidden="true" />{t('Fix listing')}</Link>
            <Link to={`/owner/listings/${listing._id}/preview`} className={secondaryLink}><Eye size={16} aria-hidden="true" />{t('Preview & resubmit')}</Link>
          </div>
        )}
        {listing.status === 'approved' && (
          <Link to={`/dorms/${listing._id}`} className={secondaryLink}><Eye size={16} aria-hidden="true" />{t('View public page')}</Link>
        )}
        {listing.status === 'draft' && (
          <Link to={`/owner/listings/${listing._id}/preview`} className={secondaryLink}><Eye size={16} aria-hidden="true" />{t('Preview & submit')}</Link>
        )}

        {listing.adminFeedback.length > 0 && <FeedbackTimeline entries={listing.adminFeedback} />}
      </div>
    </DashboardLayout>
  )
}

export default AdminFeedback
