import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, RotateCw } from 'lucide-react'
import AmenitiesList from '../../components/common/AmenitiesList'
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
import DormLocation from './DormLocation'
import MobileRequestBar from './MobileRequestBar'
import OwnerCard from './OwnerCard'
import RequestForm from './RequestForm'
import DormReviews from './reviews/DormReviews'

function DormDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: dorm, isLoading, error, errorStatus, refetch } = useFetch(() => getDorm(id), [id])
  const { data: universities } = useFetch(getUniversities, [])
  const { canSave, isSaved, toggleSave } = useSavedDorms()

  // Back to the search with the same filters. If the page was opened directly (no history), go to /search.
  // React Router saves the history position in window.history.state.idx.
  const handleBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/search'))

  const backButton = (
    <button type="button" onClick={handleBack} className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-black">
      <ArrowLeft size={16} aria-hidden="true" />
      Back to results
    </button>
  )

  if (isLoading && !dorm) return <div className="py-32"><Loader size={36} label="Loading dorm" /></div>

  if (errorStatus === 404 || errorStatus === 400) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState title="Dorm not found" message="This dorm does not exist anymore or was removed by its owner.">
          <Link to="/search" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">Browse dorms</Link>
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
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
        </Alert>
      </div>
    )
  }

  // Distance: from the student's own university if we know it, else from the dorm's university
  const universityId = user?.university || dorm.university
  const university = (universities || []).find((item) => item._id === universityId)

  const facts = [
    { label: 'Capacity', value: `${dorm.capacity} ${dorm.capacity === 1 ? 'student' : 'students'}` },
    { label: 'Minimum lease', value: `${dorm.minLeaseMonths} months` },
    { label: 'Property', value: dorm.propertyType },
  ]

  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
      {backButton}

      <div className="mt-4 space-y-6">
        <DormHeader dorm={dorm} showSaveButton={canSave} isSaved={isSaved(dorm._id)} onToggleSave={toggleSave} />
        <PhotoGallery photos={dorm.photos} title={dorm.title} />
      </div>

      <div className="mt-10 grid gap-10 pb-12 lg:grid-cols-[1fr_380px]">
        <div className="min-w-0 space-y-10">
          <dl className="grid grid-cols-3 gap-3">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-lg bg-neutral-50 p-3">
                <dt className="text-xs text-neutral-500">{fact.label}</dt>
                <dd className="mt-1 font-semibold capitalize">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h2 className="text-xl font-bold">About this home</h2>
            <p className="mt-3 leading-relaxed text-neutral-700">{dorm.description}</p>
          </section>

          <section>
            <h2 className="text-xl font-bold">Amenities</h2>
            <div className="mt-4"><AmenitiesList amenities={dorm.amenities} /></div>
          </section>

          <section>
            <h2 className="text-xl font-bold">House rules</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-neutral-700">
              {dorm.rules.map((rule) => <li key={rule}>{rule}</li>)}
            </ul>
          </section>

          <DormLocation location={dorm.location} university={university} />

          <DormReviews dormId={dorm._id} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <DormCostBox dorm={dorm} />
          <OwnerCard owner={dorm.owner} />
          <RequestForm dormId={dorm._id} ownerName={dorm.owner.fullName} />
          <p className="text-center">
            <Link to={`/report/dorm/${dorm._id}`} className="rounded text-xs font-medium text-neutral-500 underline hover:text-black">Report listing</Link>
          </p>
        </aside>
      </div>

      <MobileRequestBar rent={dorm.rent} monthlyTotal={calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts })} />
    </div>
  )
}

export default DormDetails
