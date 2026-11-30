import { Link } from 'react-router-dom'
import { Building2, Clock, MessageSquare, Plus, RotateCw, Star } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import StatCard from '../../components/ui/StatCard'
import useAuth from '../../hooks/useAuth'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getMyListings, getOwnerRequests, getOwnerReviews, getOwnerStats } from '../../services/ownerService'
import NeedsAttention from './NeedsAttention'
import RecentInquiries from './RecentInquiries'
import RecentReviews from './RecentReviews'
import { t } from '../../utils/i18n'

const ADD_LISTING_PATH = '/owner/listings/new'
const addButtonClasses = 'inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2'

// The requests don't depend on each other, so they start at the same time.
// Each list asks only for what the dashboard shows (a few items), not for everything.
async function loadDashboard() {
  const [stats, rejected, stale, requests, reviews] = await Promise.all([
    getOwnerStats(),
    getMyListings({ status: 'rejected', limit: 5 }),
    getMyListings({ needsConfirmation: 'true', limit: 5 }),
    getOwnerRequests({ limit: 5 }),
    getOwnerReviews({ limit: 3 }),
  ])
  return { stats, attention: [...rejected.listings, ...stale.listings], requests: requests.requests, reviews: reviews.reviews }
}

function OwnerDashboard() {
  const { user } = useAuth()
  // Load once when the page opens ([] = no dependencies)
  const { data, isLoading, error, refetch } = useFetch(loadDashboard, [])
  const firstName = user.fullName.split(' ')[0]

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading your dashboard')} /></div></DashboardLayout>

  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </DashboardLayout>
    )
  }

  const { stats, attention, requests, reviews } = data
  const { listingsByStatus, newRequests, avgRating, reviewCount } = stats
  // Every status added up: 0 means a brand new owner
  const listingCount = Object.values(listingsByStatus).reduce((sum, count) => sum + count, 0)

  const statCards = [
    // "Active" = approved: the listings students can see in search
    { label: t('Active listings'), value: listingsByStatus.approved, Icon: Building2 },
    { label: t('Pending approval'), value: listingsByStatus.pending, Icon: Clock },
    { label: t('New inquiries'), value: newRequests, Icon: MessageSquare },
    // No reviews yet: a dash, not 0, because 0 would look like a terrible rating
    { label: t('Average rating ({0})', [reviewCount]), value: avgRating ?? '–', Icon: Star },
  ]

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Welcome, {0}', [firstName])}</h1>
            <p className="mt-2 text-neutral-600">{t('Here is what is happening with your listings.')}</p>
          </div>
          {listingCount > 0 && (
            <Link to={ADD_LISTING_PATH} className={addButtonClasses}><Plus size={16} aria-hidden="true" />{t('Add new listing')}</Link>
          )}
        </div>

        {/* A brand new owner has nothing to count yet, so they only see how to start */}
        {listingCount === 0 ? (
          <EmptyState title={t('List your first place')} message={t('Add your dorm or apartment so students near your area can find it. You can save it as a draft and finish later.')}>
            <Link to={ADD_LISTING_PATH} className={addButtonClasses}><Plus size={16} aria-hidden="true" />{t('Add new listing')}</Link>
          </EmptyState>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
              {statCards.map((card) => <StatCard key={card.label} {...card} />)}
            </div>

            <NeedsAttention listings={attention} />

            <div className="grid gap-8 lg:grid-cols-2">
              <RecentInquiries requests={requests} />
              <RecentReviews reviews={reviews} />
            </div>
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default OwnerDashboard
