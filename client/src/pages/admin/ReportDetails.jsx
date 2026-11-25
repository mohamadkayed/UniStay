import { Link, useNavigate, useParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import { refreshAdminBadges } from '../../hooks/useAdminBadges'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getReport } from '../../services/adminService'
import { REPORT_ACTIONS, REPORT_REASON_LABELS, REPORT_STATUSES } from '../../utils/constants'
import { formatDaysAgo, formatShortDate } from '../../utils/formatDate'
import ReportDecisionForm from './reports/ReportDecisionForm'
import ReportTarget from './reports/ReportTarget'

const backLink = <Link to="/admin/reports" className="text-sm font-semibold text-neutral-600 hover:text-black">← Reports</Link>

// /admin/reports/:id: the report, what was reported, and the decision (or the decision already taken)
function ReportDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data: report, isLoading, error, errorStatus, refetch } = useFetch(() => getReport(id), [id])

  const handleDone = (result) => {
    refreshAdminBadges() // fewer open reports in the sidebar badge
    const verb = result.status === 'resolved' ? 'resolved' : 'dismissed'
    const count = result.reportsClosed === 1 ? 'The report was' : `${result.reportsClosed} reports were`
    navigate('/admin/reports', { state: { successMessage: `${count} ${verb}, and the reporters were told.` } })
  }

  if (isLoading && !report) return <DashboardLayout><div className="py-32"><Loader size={36} label="Loading the report" /></div></DashboardLayout>
  if (error) {
    return (
      <DashboardLayout>
        <div className="space-y-4">
          {backLink}
          <Alert type="error">
            <p>{errorStatus === 404 ? 'This report does not exist.' : error}</p>
            {errorStatus !== 404 && <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>}
          </Alert>
        </div>
      </DashboardLayout>
    )
  }

  const status = REPORT_STATUSES.find((item) => item.value === report.status)
  const isOpen = report.status === 'open' || report.status === 'in_review'
  const resolution = report.resolution

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        {backLink}
        <div className="flex flex-wrap items-center gap-3">
          <h1 className="text-3xl font-extrabold tracking-tight">{REPORT_REASON_LABELS[report.reason] || report.reason}</h1>
          <Badge variant={status?.badge}>{status?.label || report.status}</Badge>
          {report.priority === 'high' && <Badge variant="danger">High priority</Badge>}
        </div>

        <div className="grid gap-6 lg:grid-cols-[1fr_400px]">
          <div className="min-w-0 space-y-6">
            <section className="rounded-xl border border-neutral-200 bg-white p-5">
              <p className="text-sm text-neutral-500">
                Reported by <span className="font-semibold text-neutral-900">{report.reporter.fullName}</span> on {formatShortDate(report.createdAt)} ({formatDaysAgo(report.createdAt)})
              </p>
              <p className="mt-3 whitespace-pre-line">{report.details || <span className="text-neutral-500">No details written.</span>}</p>
              {report.otherReports > 0 && (
                <p className="mt-4 text-sm font-semibold">This {report.targetType === 'listing' ? 'dorm' : report.targetType} was reported {report.otherReports + 1} times in total.</p>
              )}
            </section>
            <ReportTarget report={report} />
          </div>

          <aside className="lg:sticky lg:top-6 lg:self-start">
            {isOpen ? (
              <ReportDecisionForm key={report._id} report={report} onDone={handleDone} />
            ) : (
              <section className="space-y-2 rounded-xl border border-neutral-200 bg-white p-5 text-sm">
                <h2 className="font-bold">Decision</h2>
                <p>Action: <span className="font-semibold">{REPORT_ACTIONS.find((item) => item.value === resolution?.action)?.label || 'No action'}</span></p>
                {resolution?.note && <p className="whitespace-pre-line text-neutral-700">“{resolution.note}”</p>}
                {resolution?.resolvedAt && <p className="text-neutral-500">{formatShortDate(resolution.resolvedAt)}</p>}
              </section>
            )}
          </aside>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ReportDetails
