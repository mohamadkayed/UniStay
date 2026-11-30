import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, RotateCw } from 'lucide-react'
import PhotoGallery from '../../components/common/PhotoGallery'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import useAuth from '../../hooks/useAuth'
import useFetch from '../../hooks/useFetch'
import useSavedDorms from '../../hooks/useSavedDorms'
import { getDorm } from '../../services/dormService'
import { getUniversities } from '../../services/universityService'
import { calculateMonthlyTotal } from '../../utils/calculateCost'
import DormCostBox from './DormCostBox'
import DormHeader from './DormHeader'
import DormInfoSections from './DormInfoSections'
import MobileRequestBar from './MobileRequestBar'
import OwnerCard from './OwnerCard'
import RequestForm from './RequestForm'
import DormReviews from './reviews/DormReviews'
import { t } from '../../utils/i18n'

function DormDetails() {
  const { id } = useParams() // the dorm id from the URL /dorms/:id
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: dorm, isLoading, error, errorStatus, refetch } = useFetch(() => getDorm(id), [id])
  const { data: universities } = useFetch(getUniversities, [])
  const { canSave, isSaved, toggleSave } = useSavedDorms() // heart button: students only

  // Back to the search with the same filters. If the page was opened directly (no history), go to /search.
  // React Router saves the history position in window.history.state.idx.
  const handleBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/search'))

  const backButton = (
    <button type="button" onClick={handleBack} className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-black">
      <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />
     {t('Back to results')}
    </button>
  )

  // The page shows one of 4 states: loading, not found, error, or the real content
  if (isLoading && !dorm) return <div className="py-32"><Loader size={36} label={t('Loading dorm')} /></div>

  if (errorStatus === 404 || errorStatus === 400) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState title={t('Dorm not found')} message={t('This dorm does not exist anymore or was removed by its owner.')}>
          <Link to="/search" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Browse dorms')}</Link>
        </EmptyState>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-16">
        {backButton}
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </div>
    )
  }

  // Distance: from the student's own university if we know it, else from the dorm's university
  const universityId = user?.university || dorm.university
  const university = (universities || []).find((item) => item._id === universityId)

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
      {backButton}

      <div className="mt-4 space-y-6">
        <DormHeader dorm={dorm} showSaveButton={canSave} isSaved={isSaved(dorm._id)} onToggleSave={toggleSave} />
        <PhotoGallery photos={dorm.photos} title={dorm.title} />
      </div>

      <div className="mt-10 grid gap-10 pb-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-10">
          {/* The shared sections (also used by the owner's preview), then what only the public page has: reviews */}
          <DormInfoSections dorm={dorm} university={university} />
          <DormReviews dormId={dorm._id} />
        </div>

        {/* Right column: cost, owner and the request form. It sticks while scrolling on desktop. */}
        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <DormCostBox dorm={dorm} />
          <OwnerCard owner={dorm.owner} />
          <RequestForm dormId={dorm._id} ownerName={dorm.owner.fullName} genderPolicy={dorm.genderPolicy} />
          {/* Not on the owner's own listing: the server refuses "report your own listing" */}
          {user?._id !== dorm.owner._id && (
            <p className="text-center">
              <Link to={`/report/dorm/${dorm._id}`} className="rounded text-xs font-medium text-neutral-500 underline hover:text-black">{t('Report listing')}</Link>
            </p>
          )}
        </aside>
      </div>

      {/* Phones only: a bottom bar with the price and a button to the request form */}
      <MobileRequestBar rent={dorm.rent} monthlyTotal={calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts })} genderPolicy={dorm.genderPolicy} />
    </div>
  )
}

export default DormDetails
