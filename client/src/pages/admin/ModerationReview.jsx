import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { Mail, Phone, RotateCcw, RotateCw } from 'lucide-react'
import PhotoGallery from '../../components/common/PhotoGallery'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import { refreshAdminBadges } from '../../hooks/useAdminBadges'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getAdminListing } from '../../services/adminService'
import { getUniversities } from '../../services/universityService'
import { LISTING_STATUSES } from '../../utils/constants'
import { formatDaysAgo } from '../../utils/formatDate'
import DormCostBox from '../dorms/DormCostBox'
import DormHeader from '../dorms/DormHeader'
import DormInfoSections from '../dorms/DormInfoSections'
import OwnerCard from '../dorms/OwnerCard'
import FeedbackTimeline from '../owner/admin-feedback/FeedbackTimeline'
import DecisionPanel from './moderation/DecisionPanel'
import ProofDocument from './moderation/ProofDocument'
import ReviewChecklist from './moderation/ReviewChecklist'
import { t } from '../../utils/i18n'

// The listing (any status, with its owner and feedback history) + the universities (for "X km from campus")
async function loadReview(listingId) {
  const [listing, universities] = await Promise.all([getAdminListing(listingId), getUniversities()])
  return { listing, universities }
}

// /admin/moderation/:id: the listing the way students will see it (the same sections as DormDetails),
// with the history, a checklist and the decision. After deciding, the admin goes straight to the next listing.
function ModerationReview() {
  const { id } = useParams()
  const navigate = useNavigate()
  const successMessage = useLocation().state?.successMessage // the decision on the previous listing
  const { data, isLoading, error, errorStatus, refetch } = useFetch(() => loadReview(id), [id])

  const handleDone = (result, message) => {
    refreshAdminBadges() // one listing less in the "Moderation queue" badge
    if (result.nextListingId) navigate(`/admin/moderation/${result.nextListingId}`, { state: { successMessage: message } })
    else navigate('/admin/moderation', { state: { successMessage: `${message} ${t('The queue is empty.')}` } })
  }

  const backLink = <Link to="/admin/moderation" className="text-sm font-semibold text-neutral-600 hover:text-black">{t('← Moderation queue')}</Link>

  if (isLoading && !data) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading the listing')} /></div></DashboardLayout>
  if (error) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          {backLink}
          <Alert type="error">
            <p>{errorStatus === 404 ? t('This listing does not exist.') : error}</p>
            {errorStatus !== 404 && <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>}
          </Alert>
        </div>
      </DashboardLayout>
    )
  }

  const { listing, universities } = data
  const university = universities.find((item) => item._id === listing.university)
  const isPending = listing.status === 'pending'
  const status = LISTING_STATUSES.find((item) => item.value === listing.status)
  const { owner } = listing

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          {backLink}
          <div className="flex flex-wrap gap-2">
            {listing.isResubmitted && <Badge variant="warning"><RotateCcw size={12} className="me-1" aria-hidden="true" />{t('Resubmitted')}</Badge>}
            <Badge variant={status?.badge}>{status?.label || listing.status}</Badge>
          </div>
        </div>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {!isPending && (
          <Alert type="info">{t('This listing is {0}, so there is nothing to decide.', [t(listing.status)])}</Alert>
        )}

        <DormHeader dorm={listing} showSaveButton={false} showShareButton={false} />
        <p className="-mt-3 text-sm text-neutral-500">{t('Submitted')} {formatDaysAgo(listing.submittedAt || listing.createdAt)}</p>
        <PhotoGallery photos={listing.photos} title={listing.title} />

        <div className="grid gap-10 pb-12 lg:grid-cols-[1fr_380px]">
          <div className="min-w-0 space-y-8">
            {/* The same sections as the public page, so the admin checks exactly what students will see */}
            <DormInfoSections dorm={listing} university={university} />
            {listing.adminFeedback.length > 0 && <FeedbackTimeline entries={listing.adminFeedback} resubmittedLabel={t('Owner resubmitted')} />}
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            {/* key: a new listing gets a fresh, empty form and checklist */}
            {isPending && <DecisionPanel key={listing._id} listing={listing} onDone={handleDone} />}
            <ProofDocument listing={listing} />
            {isPending && <ReviewChecklist key={`checklist-${listing._id}`} />}
            <DormCostBox dorm={listing} />
            <OwnerCard owner={owner} />
            {/* Only admins see the owner's contact, e.g. to call about a detail before deciding */}
            <section className="space-y-2 rounded-xl border border-neutral-200 bg-white p-5 text-sm">
              <h2 className="font-bold">{t('Owner contact')}</h2>
              {owner.email && <p className="flex items-center gap-2 break-all"><Mail size={15} className="shrink-0" aria-hidden="true" />{owner.email}</p>}
              {owner.phone && <p className="flex items-center gap-2"><Phone size={15} className="shrink-0" aria-hidden="true" />{owner.phone}</p>}
              {owner.status === 'suspended' && <p className="font-semibold text-red-700">{t('This owner is suspended, so the listing can only be rejected.')}</p>}
            </section>
          </aside>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ModerationReview
