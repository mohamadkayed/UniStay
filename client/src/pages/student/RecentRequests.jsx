import { Link } from 'react-router-dom'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { REQUEST_STATUSES } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import { t } from '../../utils/i18n'

const RECENT_COUNT = 3

function RecentRequests({ requests }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('Recent requests')}</h2>
        <Link to="/student/requests" className="text-sm font-semibold text-neutral-600 hover:text-black">{t('View all')}</Link>
      </div>

      {requests.length === 0 ? (
        <div className="mt-4">
          <EmptyState title={t('No requests yet')} message={t('When you contact an owner about a dorm, it will show up here.')} />
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
          {requests.slice(0, RECENT_COUNT).map((request) => {
            const status = REQUEST_STATUSES.find((item) => item.value === request.status)
            return (
              <li key={request._id}>
                <Link to={`/student/requests/${request._id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-neutral-50">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{request.dorm.title}</span>
                    <span className="block text-sm text-neutral-500">{formatShortDate(request.createdAt)}</span>
                  </span>
                  <Badge variant={status?.badge}>{status?.label || request.status}</Badge>
                </Link>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default RecentRequests
