import { Link } from 'react-router-dom'
import { Bell, Heart, MessageSquare, RotateCw, Users } from 'lucide-react'
import DormCard from '../../components/common/DormCard'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import StatCard from '../../components/ui/StatCard'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getDormsForStudent } from '../../services/dormService'
import { getNotifications } from '../../services/notificationService'
import { getMyRequests } from '../../services/requestService'
import { getRoommateRequests } from '../../services/roommateService'
import { getUniversities } from '../../services/universityService'
import { getProfile, getSavedDorms } from '../../services/userService'
import { hasHousingPreferences, rankDorms } from '../../utils/scoreDorm'
import QuickActions from './QuickActions'
import RecentRequests from './RecentRequests'
import { t } from '../../utils/i18n'

const DASHBOARD_RECOMMENDATIONS = 3 // the dashboard shows only the top 3

// The profile comes first because the dorms to recommend depend on the student's university and cities.
// Everything else starts at the same time, so the page waits only for the slowest request.
async function loadDashboard() {
  const profile = await getProfile()
  const [savedDorms, requests, notifications, roommateRequests, universities, dorms] = await Promise.all([
    getSavedDorms(),
    getMyRequests({ limit: 3 }), // the dashboard shows the 3 most recent; counts give the totals
    getNotifications({ unreadOnly: true }),
    getRoommateRequests(),
    getUniversities(),
    getDormsForStudent(profile),
  ])
  return { profile, savedDorms, requests, notifications, roommateRequests, universities, dorms }
}

// True if the student still has to fill something important in the profile
function isProfileIncomplete(profile) {
  const preferences = profile.preferences
  return !profile.university || !profile.major || !profile.year || !preferences?.maxBudget || !preferences?.transportMode
}

function StudentDashboard() {
  // useFetch gives { data, isLoading, error, refetch }: load once when the page opens ([] = no dependencies)
  const { data, isLoading, error, refetch } = useFetch(loadDashboard, [])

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

  const { profile, savedDorms, requests, notifications, roommateRequests, universities, dorms } = data
  const university = universities.find((item) => item._id === profile.university)
  const hasPreferences = hasHousingPreferences(profile)
  // Scoring happens in the browser (utils/scoreDorm.js). No preferences = nothing to rank.
  const recommendations = hasPreferences ? rankDorms(dorms, profile, university).slice(0, DASHBOARD_RECOMMENDATIONS) : []

  // The 4 number cards at the top
  const stats = [
    { label: t('Saved dorms'), value: savedDorms.length, Icon: Heart },
    { label: t('Active requests'), value: requests.counts.pending + requests.counts.accepted, Icon: MessageSquare },
    { label: t('Unread notifications'), value: notifications.unreadCount, Icon: Bell },
    // Only requests still waiting for this student's answer
    { label: t('Roommate requests'), value: roommateRequests.received.filter((item) => item.status === 'pending').length, Icon: Users },
  ]

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Welcome,')} {profile.fullName.split(' ')[0]}</h1>
          {university && <p className="mt-2 text-neutral-600">{university.name}</p>}
        </div>

        {isProfileIncomplete(profile) && (
          <Alert type="info">
            <Link to="/student/profile" className="font-semibold underline">{t('Complete your profile to get better recommendations')}</Link>
          </Alert>
        )}

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
        </div>

        <RecentRequests requests={requests.requests} />

        <section>
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-xl font-bold">{t('Recommended for you')}</h2>
            <Link to="/student/recommendations" className="text-sm font-semibold text-neutral-600 hover:text-black">{t('View all')}</Link>
          </div>
          {recommendations.length === 0 ? (
            <div className="mt-4">
              {hasPreferences ? (
                <EmptyState title={t('No matching homes yet')} message={t('Try adding more cities to your preferences.')} />
              ) : (
                <EmptyState title={t('Tell us what you\'re looking for')} message={t('Add your budget and preferences so we can rank homes for you.')}>
                  <Link to="/student/profile?tab=housing" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Set your preferences')}</Link>
                </EmptyState>
              )}
            </div>
          ) : (
            <div className="mt-4 grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {recommendations.map(({ dorm, score, reasons, warning }) => (
                <DormCard key={dorm._id} dorm={dorm} matchScore={score} reasons={reasons} warning={warning} />
              ))}
            </div>
          )}
        </section>

        <QuickActions />
      </div>
    </DashboardLayout>
  )
}

export default StudentDashboard
