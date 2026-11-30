import { Link } from 'react-router-dom'
import Badge from '../../components/ui/Badge'
import EmptyState from '../../components/ui/EmptyState'
import { REQUEST_STATUSES } from '../../utils/constants'
import { timeAgo } from '../../utils/timeAgo'
import { t } from '../../utils/i18n'

const RECENT_COUNT = 5
const INBOX_PATH = '/owner/requests'

// The server already sorts the inbox by the latest message, so the first 5 are the most recent
function RecentInquiries({ requests }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('Recent inquiries')}</h2>
        <Link to={INBOX_PATH} className="text-sm font-semibold text-neutral-600 hover:text-black">{t('View all')}</Link>
      </div>

      {requests.length === 0 ? (
        <div className="mt-4">
          <EmptyState title={t('No inquiries yet')} message={t('When a student asks about one of your listings, it will show up here.')} />
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
          {requests.slice(0, RECENT_COUNT).map((request) => {
            const status = REQUEST_STATUSES.find((item) => item.value === request.status)
            // Only the first name: the full name is for the request page
            const firstName = request.student.fullName?.split(' ')[0] || t('A student')
            return (
              <li key={request._id}>
                <Link to={`${INBOX_PATH}/${request._id}`} className="flex items-center justify-between gap-3 p-4 hover:bg-neutral-50">
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{firstName}</span>
                    <span className="block truncate text-sm text-neutral-500">{request.dorm.title} · {timeAgo(request.lastMessageAt || request.createdAt)}</span>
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

export default RecentInquiries
