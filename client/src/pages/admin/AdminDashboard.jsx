import { Building2, Flag, House, RotateCw, Users } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import StatCard from '../../components/ui/StatCard'
import useAuth from '../../hooks/useAuth'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getActivityLog, getAdminStats } from '../../services/adminService'
import NeedsAction from './dashboard/NeedsAction'
import RecentActivity from './dashboard/RecentActivity'
import { t } from '../../utils/i18n'

const RECENT_ACTIVITY_COUNT = 8

// The two requests don't depend on each other, so they start at the same time
async function loadDashboard() {
  const [stats, activity] = await Promise.all([getAdminStats(), getActivityLog({ limit: RECENT_ACTIVITY_COUNT })])
  return { stats, logs: activity.logs }
}

// Screen 30: the platform in numbers, what is waiting for the admin, and the latest admin actions. No charts.
function AdminDashboard() {
  const { user } = useAuth()
  // Load once when the page opens ([] = no dependencies)
  const { data, isLoading, error, refetch } = useFetch(loadDashboard, [])
  const firstName = user.fullName.split(' ')[0]

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading the dashboard')} /></div></DashboardLayout>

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

  const { stats, logs } = data
  const statCards = [
    { label: t('Students'), value: stats.students, Icon: Users },
    { label: t('Owners'), value: stats.owners, Icon: House },
    // Approved = the listings students can find
    { label: t('Approved listings'), value: stats.listingsByStatus.approved, Icon: Building2 },
    { label: t('Open reports'), value: stats.openReports, Icon: Flag },
  ]

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-8">
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{t('Admin dashboard')}</p>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Welcome, {0}', [firstName])}</h1>
          <p className="mt-2 text-neutral-600">{t('Here is what is happening on UniStay.')}</p>
        </div>

        <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          {statCards.map((card) => <StatCard key={card.label} {...card} />)}
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-2">
          <NeedsAction stats={stats} />
          <RecentActivity logs={logs} />
        </div>
      </div>
    </DashboardLayout>
  )
}

export default AdminDashboard
