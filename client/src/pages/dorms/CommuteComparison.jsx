import { useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getDorm } from '../../services/dormService'
import { getUniversities } from '../../services/universityService'
import { getProfile, getSavedDorms } from '../../services/userService'
import { toAmount } from '../../utils/calculateCost'
import { buildCommuteRows, DEFAULT_TRIPS_PER_WEEK, findCheapestOption, findFastestOption, MAX_DORMS_TO_COMPARE } from '../../utils/commute'
import CommuteCards from './commute/CommuteCards'
import CommuteControls from './commute/CommuteControls'
import CommuteSummary from './commute/CommuteSummary'
import CommuteTable from './commute/CommuteTable'
import CommuteTimeBars from './commute/CommuteTimeBars'
import { t } from '../../utils/i18n'

// "1,3" → ['1', '3']. Repeated ids are removed and only the first 3 are kept.
function readIds(idsText) {
  return [...new Set(idsText.split(',').filter(Boolean))].slice(0, MAX_DORMS_TO_COMPARE)
}

// Gets everything the page needs in one go. Promise.all runs the 3 requests at the same time.
async function loadCommuteData(linkedIds) {
  const [profile, universities, savedDorms] = await Promise.all([getProfile(), getUniversities(), getSavedDorms()])
  const missingIds = linkedIds.filter((id) => !savedDorms.some((dorm) => dorm._id === id))
  // A wrong id in the link should not break the page, so that dorm is skipped
  const linkedDorms = await Promise.all(missingIds.map((id) => getDorm(id).catch(() => null)))
  return { defaultUniversityId: profile.university, universities, dorms: [...savedDorms, ...linkedDorms.filter(Boolean)] }
}

// The university and dorms live in the URL (/commute?university=uni-1&ids=2,7), so a link can open this comparison
function CommuteComparison() {
  const [searchParams, setSearchParams] = useSearchParams()
  // Kept as text because it is the value of an input
  const [tripsPerWeek, setTripsPerWeek] = useState(String(DEFAULT_TRIPS_PER_WEEK))
  const linkedIds = readIds(searchParams.get('ids') || '')

  // Dorms are loaded once. After that, ticking a box only changes which of them are shown.
  const { data, isLoading, error, refetch } = useFetch(() => loadCommuteData(linkedIds), [])

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading your commute')} /></div></DashboardLayout>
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

  // Changes one value in the URL and keeps the others (copy the old params first)
  const updateParam = (name, value) => {
    const newParams = new URLSearchParams(searchParams)
    newParams.set(name, value)
    setSearchParams(newParams)
  }

  const universityId = searchParams.get('university') || data.defaultUniversityId || ''
  const university = data.universities.find((item) => item._id === universityId)
  // No ids in the URL yet: start with the first saved dorms. An empty ?ids= means the student unticked them all.
  const chosenIds = searchParams.has('ids') ? linkedIds : data.dorms.slice(0, MAX_DORMS_TO_COMPARE).map((dorm) => dorm._id)
  const chosenDorms = data.dorms.filter((dorm) => chosenIds.includes(dorm._id))

  // One row for each dorm, with time and cost for every transport mode (see utils/commute.js)
  const rows = university ? buildCommuteRows(university, chosenDorms, toAmount(tripsPerWeek)) : []
  const allOptions = rows.flatMap((row) => row.options)
  const fastest = rows.length > 0 ? findFastestOption(allOptions) : null
  const cheapest = rows.length > 0 ? findCheapestOption(allOptions) : null

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Commute comparison')}</h1>
          <p className="mt-2 text-neutral-600">{t('Distance, travel time and monthly transport cost from each saved home.')}</p>
        </div>

        <CommuteControls
          universities={data.universities}
          universityId={universityId}
          onUniversityChange={(id) => updateParam('university', id)}
          tripsPerWeek={tripsPerWeek}
          onTripsChange={setTripsPerWeek}
          dorms={data.dorms}
          chosenDormIds={chosenDorms.map((dorm) => dorm._id)}
          onDormsChange={(ids) => updateParam('ids', ids.join(','))}
        />

        <Alert type="info">{t('Estimates based on straight-line distance. Real roads are longer, and fares are rough averages.')}</Alert>

        {data.dorms.length === 0 && (
          <EmptyState title={t('No saved homes yet')} message={t('Save a home you like, then compare the commute from here.')}>
            <Link to="/search" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Search dorms')}</Link>
          </EmptyState>
        )}
        {data.dorms.length > 0 && rows.length === 0 && (
          <EmptyState title={t('Nothing to compare yet')} message={t('Choose a university and at least one home above.')} />
        )}

        {rows.length > 0 && (
          <>
            <CommuteSummary fastest={fastest} cheapest={cheapest} />
            <CommuteTable rows={rows} fastest={fastest} cheapest={cheapest} />
            <CommuteCards rows={rows} fastest={fastest} cheapest={cheapest} />
            <CommuteTimeBars rows={rows} />
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default CommuteComparison
