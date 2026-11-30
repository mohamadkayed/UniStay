import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import DataTable from '../../components/ui/DataTable'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import Select from '../../components/ui/Select'
import Tabs from '../../components/ui/Tabs'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getReports } from '../../services/adminService'
import { REPORT_REASON_LABELS, REPORT_TARGET_TYPES } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import { plural, t } from '../../utils/i18n'

const STATUS_TABS = [
  { value: 'open', label: t('Open') },
  { value: 'resolved', label: t('Resolved') },
  { value: 'dismissed', label: t('Dismissed') },
]
const TARGET_LABELS = { listing: t('Dorm'), user: t('User'), review: t('Review') }

// Screen 35: what students reported. Open reports come oldest first (they waited longest).
// The tab, filter and page live in the URL, so "Back" from a report returns to the same list.
function ReportsList() {
  const navigate = useNavigate()
  const successMessage = useLocation().state?.successMessage // sent by the details page after a decision
  const [searchParams, setSearchParams] = useSearchParams()
  const status = searchParams.get('status') || 'open'
  const targetType = searchParams.get('type') || ''
  const page = Number(searchParams.get('page')) || 1
  const { data, isLoading, error, refetch } = useFetch(() => getReports({ status, targetType, page }), [status, targetType, page])

  // A new tab or filter starts again at page 1
  const changeFilters = (changes) => {
    const next = new URLSearchParams(searchParams)
    Object.entries(changes).forEach(([key, value]) => (value ? next.set(key, value) : next.delete(key)))
    if (!('page' in changes)) next.delete('page')
    setSearchParams(next)
  }

  const columns = [
    {
      key: 'reason',
      label: t('Reason'),
      // A real link, so the keyboard can open a report too (a click anywhere on the row also works)
      render: (row) => (
        <div className="space-y-1">
          <Link to={`/admin/reports/${row._id}`} onClick={(event) => event.stopPropagation()} className="font-semibold underline-offset-2 hover:underline">
            {REPORT_REASON_LABELS[row.reason] || row.reason}
          </Link>
          {row.priority === 'high' && <div className="whitespace-nowrap"><Badge variant="danger">{t('High priority')}</Badge></div>}
        </div>
      ),
    },
    {
      key: 'target',
      label: t('Reported'),
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <span className={row.target.isDeleted ? 'text-neutral-400 line-through' : ''}>{row.target.name}</span>
          <span className="text-neutral-500">· {TARGET_LABELS[row.targetType]}</span>
          {/* Several students reported the same thing: worth a closer look */}
          {row.reportsOnTarget > 1 && <Badge variant="warning">{t('{0} reports', [row.reportsOnTarget])}</Badge>}
        </div>
      ),
    },
    { key: 'reporter', label: t('Reporter'), render: (row) => row.reporter.fullName },
    { key: 'createdAt', label: t('Date'), render: (row) => <span className="whitespace-nowrap">{formatShortDate(row.createdAt)}</span> },
  ]

  // The tab name in the chosen language ("Resolved"), for the table caption and the empty message

  const statusLabel = STATUS_TABS.find((tab) => tab.value === status)?.label

  let content
  if (isLoading && !data) content = <div className="py-24"><Loader size={32} label={t('Loading reports')} /></div>
  else if (error) {
    content = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  } else {
    content = (
      <>
        <p className="text-sm text-neutral-500">{plural(data.total, '1 report', '{0} reports')}{status === 'open' && t(' · oldest first')}</p>
        <DataTable caption={t('Reports: {0}', [statusLabel])} columns={columns} rows={data.reports} onRowClick={(row) => navigate(`/admin/reports/${row._id}`)}
          emptyTitle={status === 'open' ? t('No open reports') : t('No reports: {0}', [statusLabel])}
          emptyMessage={status === 'open' ? t('When a student reports a dorm or a user, it shows up here.') : t('Reports you decide on show up here.')} />
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={(newPage) => changeFilters({ page: String(newPage) })} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('Reports')}</h1>
          <p className="mt-2 text-neutral-600">{t('Dorms and users that students reported. Open one to decide what to do.')}</p>
        </div>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Tabs label={t('Report status')} tabs={STATUS_TABS} activeTab={status} onChange={(value) => changeFilters({ status: value === 'open' ? '' : value })} />
          <Select id="reportType" label={t('Reported')} placeholder="" options={REPORT_TARGET_TYPES} value={targetType}
            onChange={(event) => changeFilters({ type: event.target.value })} className="w-full sm:w-44" />
        </div>
        <section aria-label={t('Reports')} className="space-y-3">{content}</section>
      </div>
    </DashboardLayout>
  )
}

export default ReportsList
