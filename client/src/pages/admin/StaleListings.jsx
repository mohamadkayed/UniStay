import { useState } from 'react'
import { BellRing, Eye, EyeOff, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import DataTable from '../../components/ui/DataTable'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import { refreshAdminBadges } from '../../hooks/useAdminBadges'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getStaleListings, remindOwners } from '../../services/adminService'
import { formatShortDate } from '../../utils/formatDate'
import { getErrorMessage } from '../../utils/getErrorMessage'
import FreshnessBadge, { DaysSinceConfirmed } from './stale/FreshnessBadge'
import FreshnessRules from './stale/FreshnessRules'
import VisibilityModal from './stale/VisibilityModal'
import { plural, t } from '../../utils/i18n'

const checkboxClasses = 'h-4 w-4 cursor-pointer accent-black'

// Screen 34: live listings whose owner hasn't confirmed availability lately, and the ones an admin hid.
// The admin reminds owners (one or many at once) or hides / shows a listing.
function StaleListings() {
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useFetch(() => getStaleListings({ page }), [page])
  const [selectedIds, setSelectedIds] = useState([])
  const [reminding, setReminding] = useState('') // 'bulk', a listing id, or '' — which Remind button shows the spinner
  const [visibilityListing, setVisibilityListing] = useState(null) // the listing in the Hide / Show modal
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // A fresh listing (only here because it is hidden) has nothing to confirm, so it can't be reminded
  const remindable = (data?.listings || []).filter((listing) => listing.freshness !== 'fresh')
  const isAllSelected = remindable.length > 0 && selectedIds.length === remindable.length

  const handlePageChange = (newPage) => {
    setSelectedIds([]) // the ticks belong to the rows of the old page
    setPage(newPage)
  }

  const toggleRow = (id) => setSelectedIds(selectedIds.includes(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id])
  const toggleAll = () => setSelectedIds(isAllSelected ? [] : remindable.map((listing) => listing._id))

  // listingIds: one row (the row's Remind button) or the ticked rows (the bulk button)
  const handleRemind = async (listingIds, buttonKey) => {
    setSuccessMessage('')
    setErrorMessage('')
    setReminding(buttonKey)
    try {
      const result = await remindOwners(listingIds)
      const owners = result.ownersNotified === 1 ? t('1 owner') : t('{0} owners', [result.ownersNotified])
      const listings = result.listings === 1 ? t('1 listing') : t('{0} listings', [result.listings])
      setSuccessMessage(t('Reminder sent to {0} about {1}.', [owners, listings]))
      setSelectedIds([])
    } catch (remindError) {
      setErrorMessage(getErrorMessage(remindError, t('Could not send the reminder. Please try again.')))
    } finally {
      setReminding('')
    }
  }

  const handleVisibilityDone = (message) => {
    setVisibilityListing(null)
    setErrorMessage('')
    setSuccessMessage(message)
    refetch()
    refreshAdminBadges() // a hidden listing no longer counts as stale
  }

  const columns = [
    {
      key: 'select',
      label: <input type="checkbox" className={checkboxClasses} checked={isAllSelected} onChange={toggleAll} disabled={remindable.length === 0} aria-label={t('Select all listings on this page')} />,
      render: (row) => row.freshness !== 'fresh' && (
        <input type="checkbox" className={checkboxClasses} checked={selectedIds.includes(row._id)} onChange={() => toggleRow(row._id)} aria-label={t('Select {0}', [row.title])} />
      ),
    },
    { key: 'title', label: t('Listing'), render: (row) => <div className="min-w-40"><p className="font-semibold">{row.title}</p><p className="text-neutral-500">{row.city}</p></div> },
    { key: 'owner', label: t('Owner'), render: (row) => row.owner.fullName },
    { key: 'lastConfirmedAt', label: t('Last confirmed'), render: (row) => <span className="whitespace-nowrap">{row.lastConfirmedAt ? formatShortDate(row.lastConfirmedAt) : '–'}</span> },
    { key: 'days', label: t('Days'), render: (row) => <DaysSinceConfirmed days={row.daysSinceConfirmed} rules={data.rules} /> },
    { key: 'status', label: t('Status'), render: (row) => <span className="whitespace-nowrap"><FreshnessBadge listing={row} /></span> },
    {
      key: 'actions',
      label: t('Actions'),
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          {row.freshness !== 'fresh' && (
            <Button variant="secondary" onClick={() => handleRemind([row._id], row._id)} isLoading={reminding === row._id} disabled={Boolean(reminding)}>
              <BellRing size={16} aria-hidden="true" />{t('Remind')}<span className="sr-only"> {t('the owner of {0}', [row.title])}</span>
            </Button>
          )}
          <Button variant="ghost" onClick={() => setVisibilityListing(row)}>
            {row.isHidden ? <Eye size={16} aria-hidden="true" /> : <EyeOff size={16} aria-hidden="true" />}
            {row.isHidden ? t('Unhide') : t('Hide')}<span className="sr-only"> {row.title}</span>
          </Button>
        </div>
      ),
    },
  ]

  let content
  if (isLoading && !data) content = <div className="py-24"><Loader size={32} label={t('Loading stale listings')} /></div>
  else if (error) {
    content = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  } else {
    content = (
      <>
        <FreshnessRules rules={data.rules} />
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-neutral-500">{plural(data.total, '1 listing', '{0} listings')} {t('· oldest confirmation first')}</p>
          <Button onClick={() => handleRemind(selectedIds, 'bulk')} isLoading={reminding === 'bulk'} disabled={selectedIds.length === 0 || Boolean(reminding)}>
            {reminding !== 'bulk' && <BellRing size={16} aria-hidden="true" />}
           {t('Send reminder')}{selectedIds.length > 0 && ` (${selectedIds.length})`}
          </Button>
        </div>
        <DataTable caption={t('Stale and hidden listings')} columns={columns} rows={data.listings}
          emptyTitle={t('Every listing is fresh')} emptyMessage={t('No live listing has gone {0} days without a confirmation.', [data.rules.staleDays])} />
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={handlePageChange} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('Stale listings')}</h1>
          <p className="mt-2 text-neutral-600">{t('Live listings whose owner has not confirmed they are still available.')}</p>
        </div>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}
        <section aria-label={t('Stale listings')} className="space-y-4">{content}</section>
      </div>

      {visibilityListing && (
        <VisibilityModal key={visibilityListing._id} listing={visibilityListing} onClose={() => setVisibilityListing(null)} onDone={handleVisibilityDone} />
      )}
    </DashboardLayout>
  )
}

export default StaleListings
