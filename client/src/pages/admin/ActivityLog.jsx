import { useSearchParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getActivityLog } from '../../services/adminService'
import LogEntry from './activity-log/LogEntry'
import LogFilters from './activity-log/LogFilters'
import { plural, t } from '../../utils/i18n'

// Screen 38: every change an admin made, newest first, 25 per page. Read-only: nothing here can be edited
// or deleted, so the log stays a true record. The filters live in the URL (?action=&admin=&from=&to=).
function ActivityLog() {
  const [searchParams, setSearchParams] = useSearchParams()
  const action = searchParams.get('action') || ''
  const adminId = searchParams.get('admin') || ''
  const from = searchParams.get('from') || ''
  const to = searchParams.get('to') || ''
  const page = Number(searchParams.get('page')) || 1
  const { data, isLoading, error, refetch } = useFetch(
    () => getActivityLog({ action, adminId, from, to, page }),
    [action, adminId, from, to, page],
  )

  // A new filter starts again at page 1
  const changeFilters = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next)
  }

  let content
  if (isLoading && !data) content = <div className="py-24"><Loader size={32} label={t('Loading the activity log')} /></div>
  else if (error) {
    content = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  } else if (data.logs.length === 0) {
    content = <EmptyState title={t('Nothing found')} message={t('No admin action matches these filters.')} />
  } else {
    content = (
      <>
        <p className="text-sm text-neutral-500">{plural(data.total, '1 action', '{0} actions')} {t('· newest first')}</p>
        <ol>{data.logs.map((entry, index) => <LogEntry key={entry._id} entry={entry} isLast={index === data.logs.length - 1} />)}</ol>
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={(newPage) => changeFilters({ page: String(newPage) })} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-4xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('Activity log')}</h1>
          <p className="mt-2 text-neutral-600">{t('Every change made by an admin: who, what and when. Entries can\'t be edited or deleted.')}</p>
        </div>
        {/* key: the date boxes start again from the URL when "Clear" or the URL changes them */}
        <LogFilters key={`${from}-${to}`} action={action} adminId={adminId} from={from} to={to}
          admins={data?.admins || []} onChange={changeFilters} />
        <section aria-label={t('Admin actions')} className="space-y-4">{content}</section>
      </div>
    </DashboardLayout>
  )
}

export default ActivityLog
