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

const STATUS_TABS = [
  { value: 'open', label: 'Open' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'dismissed', label: 'Dismissed' },
]
const TARGET_LABELS = { listing: 'Dorm', user: 'User', review: 'Review' }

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
      label: 'Reason',
      // A real link, so the keyboard can open a report too (a click anywhere on the row also works)
      render: (row) => (
        <div className="space-y-1">
          <Link to={`/admin/reports/${row._id}`} onClick={(event) => event.stopPropagation()} className="font-semibold underline-offset-2 hover:underline">
            {REPORT_REASON_LABELS[row.reason] || row.reason}
          </Link>
          {row.priority === 'high' && <div className="whitespace-nowrap"><Badge variant="danger">High priority</Badge></div>}
        </div>
      ),
    },
    {
      key: 'target',
      label: 'Reported',
      render: (row) => (
        <div className="flex flex-wrap items-center gap-2">
          <span className={row.target.isDeleted ? 'text-neutral-400 line-through' : ''}>{row.target.name}</span>
          <span className="text-neutral-500">· {TARGET_LABELS[row.targetType]}</span>
          {/* Several students reported the same thing: worth a closer look */}
          {row.reportsOnTarget > 1 && <Badge variant="warning">{row.reportsOnTarget} reports</Badge>}
        </div>
      ),
    },
    { key: 'reporter', label: 'Reporter', render: (row) => row.reporter.fullName },
    { key: 'createdAt', label: 'Date', render: (row) => <span className="whitespace-nowrap">{formatShortDate(row.createdAt)}</span> },
  ]

  let content
  if (isLoading && !data) content = <div className="py-24"><Loader size={32} label="Loading reports" /></div>
  else if (error) {
    content = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
      </Alert>
    )
  } else {
    content = (
      <>
        <p className="text-sm text-neutral-500">{data.total} {data.total === 1 ? 'report' : 'reports'}{status === 'open' && ' · oldest first'}</p>
        <DataTable caption={`${status} reports`} columns={columns} rows={data.reports} onRowClick={(row) => navigate(`/admin/reports/${row._id}`)}
          emptyTitle={status === 'open' ? 'No open reports' : `No ${status} reports`}
          emptyMessage={status === 'open' ? 'When a student reports a dorm or a user, it shows up here.' : 'Reports you decide on show up here.'} />
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={(newPage) => changeFilters({ page: String(newPage) })} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Reports</h1>
          <p className="mt-2 text-neutral-600">Dorms and users that students reported. Open one to decide what to do.</p>
        </div>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <Tabs label="Report status" tabs={STATUS_TABS} activeTab={status} onChange={(value) => changeFilters({ status: value === 'open' ? '' : value })} />
          <Select id="reportType" label="Reported" placeholder="" options={REPORT_TARGET_TYPES} value={targetType}
            onChange={(event) => changeFilters({ type: event.target.value })} className="w-full sm:w-44" />
        </div>
        <section aria-label="Reports" className="space-y-3">{content}</section>
      </div>
    </DashboardLayout>
  )
}

export default ReportsList
