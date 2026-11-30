import { Link, useSearchParams } from 'react-router-dom'
import { RotateCw, SlidersHorizontal } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Select from '../../components/ui/Select'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getRoommates } from '../../services/roommateService'
import { getUniversities } from '../../services/universityService'
import { getProfile } from '../../services/userService'
import { ROOMMATE_BUDGET_OPTIONS } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'
import { calculateMatchScore, isRoommateProfileReady } from '../../utils/matchScore'
import RoommateCard from './RoommateCard'
import { plural, t } from '../../utils/i18n'

const ROOMMATE_PROFILE_PATH = '/student/profile?tab=roommate'
// Turns the numbers (200, 300...) into options like "Up to $200" for the Select
const budgetOptions = ROOMMATE_BUDGET_OPTIONS.map((budget) => ({ value: String(budget), label: t('Up to {0}', [formatPrice(budget)]) }))

async function loadRoommates(universityInUrl, maxBudget) {
  const [profile, universities] = await Promise.all([getProfile(), getUniversities()])
  // Same gender only: roommates share a bedroom, and dorms in Lebanon are mostly boys-only or girls-only.
  // It is also safer, because a student only meets people they could really live with.
  const roommates = await getRoommates({ university: universityInUrl ?? profile.university, maxBudget, gender: profile.gender })
  return { profile, universities, roommates }
}

// The filters live in the URL. No university in the URL means the student's own, and an empty one means all.
function RoommateMatching() {
  const [searchParams, setSearchParams] = useSearchParams()
  const universityInUrl = searchParams.get('university')
  const maxBudget = searchParams.get('maxBudget') || ''

  const { data, isLoading, error, refetch } = useFetch(() => loadRoommates(universityInUrl, maxBudget), [universityInUrl, maxBudget])

  // The old cards stay on screen while a new filter loads
  if (isLoading && !data) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Finding your matches')} /></div></DashboardLayout>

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

  const { profile, universities, roommates } = data
  // The student must fill their own roommate profile first, or there is nothing to compare
  const isReady = isRoommateProfileReady(profile.roommateProfile)
  const getUniversity = (id) => universities.find((item) => item._id === id)

  // Changes one filter in the URL and keeps the others
  const updateFilter = (name, value) => {
    const newParams = new URLSearchParams(searchParams)
    newParams.set(name, value)
    setSearchParams(newParams)
  }

  // Scores are calculated here, because they depend on my own profile
  const matches = !isReady ? [] : roommates
    .filter((roommate) => roommate._id !== profile._id)
    .map((roommate) => ({ roommate, ...calculateMatchScore(profile.roommateProfile, roommate.roommateProfile) }))
    .sort((first, second) => second.score - first.score)

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Roommate matching')}</h1>
            <p className="mt-2 text-neutral-600">{t('Students ranked by how well your habits and budget match.')}</p>
          </div>
          {isReady && (
            <Link to={ROOMMATE_PROFILE_PATH} className={[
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
              <SlidersHorizontal size={16} aria-hidden="true" />
             {t('Edit my profile')}
            </Link>
          )}
        </div>

        {!isReady ? (
          <Alert type="info">
            <p className="font-semibold">{t('Set up your roommate profile to see your matches')}</p>
            <p className="mt-1">{t('Turn on "I\'m looking for a roommate" and answer the questions, so we can compare your habits.')}</p>
            <Link to={ROOMMATE_PROFILE_PATH} className="mt-2 inline-block rounded font-semibold underline">{t('Set up my profile')}</Link>
          </Alert>
        ) : (
          <>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="grid gap-4 sm:grid-cols-2">
                <Select id="university" label={t('University')} placeholder={t('All universities')} className="sm:w-72"
                  options={universities.map((item) => ({ value: item._id, label: item.name }))}
                  value={universityInUrl ?? profile.university ?? ''} onChange={(event) => updateFilter('university', event.target.value)} />
                <Select id="maxBudget" label={t('Max budget')} placeholder={t('Any budget')} className="sm:w-44" options={budgetOptions}
                  value={maxBudget} onChange={(event) => updateFilter('maxBudget', event.target.value)} />
              </div>
              <p className="text-sm font-medium text-neutral-500">{plural(matches.length, '1 match', '{0} matches')}</p>
            </div>

            {matches.length === 0 ? (
              <EmptyState title={t('No matches yet')} message={t('Try another university or a higher budget.')} />
            ) : (
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {matches.map((match) => {
                  const university = getUniversity(match.roommate.university)
                  return (
                    <RoommateCard key={match.roommate._id} roommate={match.roommate} score={match.score} matches={match.matches}
                      universityName={university?.shortName || university?.name} />
                  )
                })}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default RoommateMatching
