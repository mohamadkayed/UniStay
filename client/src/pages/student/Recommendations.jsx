import { Link } from 'react-router-dom'
import { RotateCw, SlidersHorizontal } from 'lucide-react'
import DormCard from '../../components/common/DormCard'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import useSavedDorms from '../../hooks/useSavedDorms'
import DashboardLayout from '../../layout/DashboardLayout'
import { getDormsForStudent } from '../../services/dormService'
import { getUniversities } from '../../services/universityService'
import { getProfile } from '../../services/userService'
import { hasHousingPreferences, rankDorms } from '../../utils/scoreDorm'
import PreferenceChips from './PreferenceChips'
import { t } from '../../utils/i18n'

const MAX_RECOMMENDATIONS = 12
const PREFERENCES_PATH = '/student/profile?tab=housing'

// The profile comes first because the dorms to load depend on the student's university and cities
async function loadRecommendations() {
  const profile = await getProfile()
  const [universities, dorms] = await Promise.all([getUniversities(), getDormsForStudent(profile)])
  return { profile, universities, dorms }
}

function Recommendations() {
  const { data, isLoading, error, refetch } = useFetch(loadRecommendations, [])
  // Lets each card show a heart and save the dorm
  const { canSave, isSaved, toggleSave, saveError } = useSavedDorms()

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Finding your best matches')} /></div></DashboardLayout>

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

  const { profile, universities, dorms } = data
  const university = universities.find((item) => item._id === profile.university)
  const hasPreferences = hasHousingPreferences(profile)
  // rankDorms gives each dorm a score and the reasons for it, best first
  const recommendations = hasPreferences ? rankDorms(dorms, profile, university).slice(0, MAX_RECOMMENDATIONS) : []

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Recommended for you')}</h1>
            <p className="mt-2 text-neutral-600">{t('Ranked by how well each home fits your preferences, with the reasons why.')}</p>
          </div>
          <Link to={PREFERENCES_PATH} className={[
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
           {t('Edit preferences')}
          </Link>
        </div>

        {saveError && <Alert type="error">{saveError}</Alert>}

        {!hasPreferences && (
          <EmptyState title={t('Tell us what you\'re looking for')} message={t('Add your budget and preferences so we can rank homes for you.')}>
            <Link to={PREFERENCES_PATH} className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Set your preferences')}</Link>
          </EmptyState>
        )}

        {hasPreferences && (
          <>
            <PreferenceChips preferences={profile.preferences} university={university} />
            {recommendations.length === 0 ? (
              <EmptyState title={t('No matching homes yet')} message={t('Try adding more cities to your preferences.')} />
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {recommendations.map(({ dorm, score, reasons, warning }) => (
                  <DormCard key={dorm._id} dorm={dorm} matchScore={score} reasons={reasons} warning={warning}
                    showSaveButton={canSave} isSaved={isSaved(dorm._id)} onToggleSave={toggleSave} />
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </DashboardLayout>
  )
}

export default Recommendations
