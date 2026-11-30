import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Plus, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import Tabs from '../../components/ui/Tabs'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getMyListings } from '../../services/ownerService'
import { LISTING_STATUSES } from '../../utils/constants'
import DeleteListingModal from './DeleteListingModal'
import OwnerListingCard from './OwnerListingCard'
import { t } from '../../utils/i18n'

const ADD_LISTING_PATH = '/owner/listings/new'
const addButtonClasses = 'inline-flex items-center gap-2 rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2'

function MyListings() {
  // The tab and the page live in the link (?status=rejected&page=2), so the dashboard can open one tab directly
  const [searchParams, setSearchParams] = useSearchParams()
  const activeTab = searchParams.get('status') || 'all'
  const page = Number(searchParams.get('page')) || 1
  // One page from the server; counts (for the tabs) cover all my listings
  const { data, isLoading, error, refetch } = useFetch(
    () => getMyListings({ status: activeTab === 'all' ? undefined : activeTab, page }),
    [activeTab, page],
  )
  const [listingToDelete, setListingToDelete] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')

  // The old page stays on screen while the next one loads, so the list doesn't flash
  if (isLoading && !data) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading your listings')} /></div></DashboardLayout>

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

  const { listings, counts, pages } = data
  const tabs = [
    { value: 'all', label: t('All'), count: counts.all },
    ...LISTING_STATUSES.map((status) => ({ value: status.value, label: status.label, count: counts[status.value] })),
  ]

  // A new tab starts at page 1
  const handleTabChange = (tab) => {
    setSuccessMessage('')
    setSearchParams(tab === 'all' ? {} : { status: tab })
  }

  const handlePageChange = (newPage) => {
    setSearchParams({ ...(activeTab === 'all' ? {} : { status: activeTab }), page: String(newPage) })
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Reload this page from the server, so the counts and the list stay right
  const handleDeleted = (listing) => {
    setListingToDelete(null)
    setSuccessMessage(t('"{0}" was deleted.', [listing.title]))
    refetch()
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('My listings')}</h1>
            <p className="mt-2 text-neutral-600">{t('Manage your places, see their status and keep them up to date.')}</p>
          </div>
          <Link to={ADD_LISTING_PATH} className={addButtonClasses}><Plus size={16} aria-hidden="true" />{t('Add listing')}</Link>
        </div>

        <Tabs label={t('Listing status')} tabs={tabs} activeTab={activeTab} onChange={handleTabChange} />

        {successMessage && <Alert type="success">{successMessage}</Alert>}

        {listings.length === 0 ? (
          <EmptyState
            title={counts.all === 0 ? t('No listings yet') : t('Nothing here')}
            message={counts.all === 0 ? t('Add your first place so students can find it.') : t('You have no listings with this status.')}
          >
            {counts.all === 0 && <Link to={ADD_LISTING_PATH} className={addButtonClasses}><Plus size={16} aria-hidden="true" />{t('Add listing')}</Link>}
          </EmptyState>
        ) : (
          <ul className="space-y-4">
            {listings.map((listing) => (
              <OwnerListingCard key={listing._id} listing={listing} onDelete={setListingToDelete} />
            ))}
          </ul>
        )}

        <Pagination currentPage={page} totalPages={pages} onPageChange={handlePageChange} />
      </div>

      <DeleteListingModal listing={listingToDelete} onClose={() => setListingToDelete(null)} onDeleted={handleDeleted} />
    </DashboardLayout>
  )
}

export default MyListings
