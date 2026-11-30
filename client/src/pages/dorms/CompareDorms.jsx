import { Link, useSearchParams } from 'react-router-dom'
import { Plus, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getDorm } from '../../services/dormService'
import { getUniversities } from '../../services/universityService'
import { getProfile } from '../../services/userService'
import { buildCompareRows } from './compare/buildCompareRows'
import CompareTable from './compare/CompareTable'
import { t } from '../../utils/i18n'

const MIN_DORMS = 2
const MAX_DORMS = 3
const WISHLIST_PATH = '/student/wishlist'

// "1,3" → ['1', '3']. Repeated ids are removed and only the first 3 are kept.
function readIds(idsText) {
  return [...new Set(idsText.split(',').filter(Boolean))].slice(0, MAX_DORMS)
}

// Loads the profile, the universities and every chosen dorm at the same time
async function loadComparison(ids) {
  const [profile, universities, dorms] = await Promise.all([getProfile(), getUniversities(), Promise.all(ids.map(getDorm))])
  return { university: universities.find((item) => item._id === profile.university), dorms }
}

// The chosen dorms live in the URL (/compare?ids=1,3), so removing a dorm only changes the URL
function CompareDorms() {
  const [searchParams, setSearchParams] = useSearchParams()
  const ids = readIds(searchParams.get('ids') || '')
  const hasEnoughDorms = ids.length >= MIN_DORMS

  // With fewer than 2 dorms we skip the request and return null
  const { data, isLoading, error, refetch } = useFetch(
    () => (hasEnoughDorms ? loadComparison(ids) : Promise.resolve(null)),
    [ids.join(',')],
  )

  if (!hasEnoughDorms) {
    return (
      <DashboardLayout>
        <EmptyState title={t('Pick at least 2 dorms to compare')} message={t('Select them from your saved homes.')}>
          <Link to={WISHLIST_PATH} className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Go to saved homes')}</Link>
        </EmptyState>
      </DashboardLayout>
    )
  }

  // After a remove, the dorms we already have are enough, so the table stays on screen with no loader
  const dorms = data ? data.dorms.filter((dorm) => ids.includes(dorm._id)) : []

  if (isLoading && dorms.length < ids.length) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading the comparison')} /></div></DashboardLayout>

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

  const handleRemove = (dormId) => {
    setSearchParams({ ids: ids.filter((id) => id !== dormId).join(',') })
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Side-by-side comparison')}</h1>
            <p className="mt-2 text-neutral-600">{t('{0} of {1} homes · the best value in each row is highlighted.', [dorms.length, MAX_DORMS])}</p>
          </div>
          {ids.length < MAX_DORMS && (
            <Link to={WISHLIST_PATH} className={[
              'inline-flex',           // Flexbox, but sized to its content
              'shrink-0',              // Never shrink
              'items-center',          // Center the children vertically
              'justify-center',        // Center the children horizontally
              'gap-2',                 // Space between the children: 0.5rem
              'rounded-lg',            // Rounded corners
              'border',                // 1px border on all sides
              'border-neutral-300',    // Light gray border
              'px-4',                  // Space inside, left and right: 1rem
              'py-2.5',                // Space inside, top and bottom: 0.625rem
              'text-sm',               // Small text
              'font-semibold',         // Semi-bold text
              'hover:bg-neutral-100',  // On hover: light gray background
            ].join(' ')}>
              <Plus size={16} aria-hidden="true" />
             {t('Add a dorm')}
            </Link>
          )}
        </div>

        <CompareTable dorms={dorms} rows={buildCompareRows(dorms, data.university)} onRemove={handleRemove} />
      </div>
    </DashboardLayout>
  )
}

export default CompareDorms
