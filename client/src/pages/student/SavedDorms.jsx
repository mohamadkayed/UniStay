import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import DormCard from '../../components/common/DormCard'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Select from '../../components/ui/Select'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getUniversities } from '../../services/universityService'
import { getProfile, getSavedDorms, toggleSaveDorm } from '../../services/userService'
import { calculateMonthlyTotal } from '../../utils/calculateCost'
import { SAVED_SORT_OPTIONS } from '../../utils/constants'
import { getDistanceKm } from '../../utils/distance'
import { getErrorMessage } from '../../utils/getErrorMessage'
import CompareBar from './CompareBar'
import { plural, t } from '../../utils/i18n'

const MAX_SELECTED = 3 // the comparison table fits up to 3 dorms

// Loads the profile (to know the university), the universities and the saved dorms together
async function loadSavedDorms() {
  const [profile, universities, savedDorms] = await Promise.all([getProfile(), getUniversities(), getSavedDorms()])
  return { university: universities.find((item) => item._id === profile.university), savedDorms }
}

// The list arrives oldest first, so reversing it puts the most recently saved first
// [...dorms] makes a copy first, because sort() and reverse() change the array they are called on
function sortDorms(dorms, sort) {
  if (sort === 'price') return [...dorms].sort((first, second) => getMonthlyTotal(first) - getMonthlyTotal(second))
  if (sort === 'distance') return [...dorms].sort((first, second) => first.distanceKm - second.distanceKm)
  return [...dorms].reverse()
}

function getMonthlyTotal(dorm) {
  return calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts })
}

function SavedDorms() {
  const { data, isLoading, error, refetch } = useFetch(loadSavedDorms, [])
  const [removedIds, setRemovedIds] = useState([]) // hidden at once, without reloading the list
  const [selectedIds, setSelectedIds] = useState([]) // dorms ticked for "Compare"
  const [sort, setSort] = useState('recent')
  const [removingId, setRemovingId] = useState(null) // the dorm being removed right now
  const [removeError, setRemoveError] = useState('')

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading your saved dorms')} /></div></DashboardLayout>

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

  const { university, savedDorms } = data
  // Distance needs a university, so without one that sort is not offered
  const sortOptions = SAVED_SORT_OPTIONS.filter((option) => option.value !== 'distance' || university)
  // Hide removed dorms and add the distance from the student's university
  const dorms = savedDorms
    .filter((dorm) => !removedIds.includes(dorm._id))
    .map((dorm) => (university ? { ...dorm, distanceKm: getDistanceKm(university, dorm.location) } : dorm))

  const handleRemove = async (dormId) => {
    setRemoveError('')
    setRemovingId(dormId)
    try {
      await toggleSaveDorm(dormId)
      // No reload: the dorm is hidden here, and it is also taken out of the selection
      setRemovedIds([...removedIds, dormId])
      setSelectedIds(selectedIds.filter((id) => id !== dormId))
    } catch (requestError) {
      setRemoveError(getErrorMessage(requestError, t('Could not remove this dorm. Please try again.')))
    } finally {
      setRemovingId(null)
    }
  }

  const handleSelect = (dormId) => {
    setSelectedIds(selectedIds.includes(dormId) ? selectedIds.filter((id) => id !== dormId) : [...selectedIds, dormId])
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Saved homes')}</h1>
            <p className="mt-2 text-neutral-600">{plural(dorms.length, '1 home', '{0} homes')} {t('· select up to {0} to compare.', [MAX_SELECTED])}</p>
          </div>
          {dorms.length > 0 && (
            <Select id="sort" label={t('Sort by')} placeholder={null} options={sortOptions} className="sm:w-52"
              value={sort} onChange={(event) => setSort(event.target.value)} />
          )}
        </div>

        {removeError && <Alert type="error">{removeError}</Alert>}

        {dorms.length === 0 ? (
          <EmptyState title={t('No saved dorms yet')} message={t('Tap the heart on any dorm to keep it here.')}>
            <Link to="/search" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Search dorms')}</Link>
          </EmptyState>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
            {sortDorms(dorms, sort).map((dorm) => {
              const isSelected = selectedIds.includes(dorm._id)
              const isSelectionFull = !isSelected && selectedIds.length >= MAX_SELECTED
              return (
                <DormCard key={dorm._id} dorm={dorm} universityName={university?.shortName} className={isSelected ? 'ring-2 ring-black' : ''}>
                  <div className="flex items-center justify-between gap-3">
                    <label className={`flex items-center gap-2 text-sm font-medium ${isSelectionFull ? 'cursor-not-allowed text-neutral-400' : 'cursor-pointer'}`}>
                      <input type="checkbox" checked={isSelected} disabled={isSelectionFull} onChange={() => handleSelect(dorm._id)}
                        aria-label={t('Select {0}', [dorm.title])} className="h-4 w-4 accent-black" />
                     {t('Select')}
                    </label>
                    <Button variant="ghost" isLoading={removingId === dorm._id} onClick={() => handleRemove(dorm._id)} aria-label={t('Remove {0}', [dorm.title])}>
                     {t('Remove')}
                    </Button>
                  </div>
                </DormCard>
              )
            })}
          </div>
        )}

        <CompareBar selectedIds={selectedIds} />
      </div>
    </DashboardLayout>
  )
}

export default SavedDorms
