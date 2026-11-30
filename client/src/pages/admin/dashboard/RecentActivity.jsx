import { Link } from 'react-router-dom'
import EmptyState from '../../../components/ui/EmptyState'
import { timeAgo } from '../../../utils/timeAgo'
import { describeLog } from '../activity-log/describeLog'
import { t } from '../../../utils/i18n'

// The latest admin actions (GET /api/admin/logs?limit=8), newest first
function RecentActivity({ logs }) {
  return (
    <section>
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-xl font-bold">{t('Recent activity')}</h2>
        <Link to="/admin/logs" className="text-sm font-semibold text-neutral-600 hover:text-black">{t('View all')}</Link>
      </div>

      {logs.length === 0 ? (
        <div className="mt-4">
          <EmptyState title={t('No activity yet')} message={t('When an admin approves, hides or suspends something, it will show up here.')} />
        </div>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
          {logs.map((entry) => {
            const { verb, targetName } = describeLog(entry)
            return (
              <li key={entry._id} className="p-4 text-sm">
                <p>
                  <span className="font-semibold">{entry.admin.fullName}</span> {verb}{' '}
                  {targetName && <span className="font-semibold">{targetName}</span>}
                </p>
                {/* A reason (suspension) or note (rejection), when the admin wrote one */}
                {(entry.details.reason || entry.details.note) && <p className="mt-0.5 truncate text-neutral-500">“{entry.details.reason || entry.details.note}”</p>}
                <p className="mt-0.5 text-xs text-neutral-500">{timeAgo(entry.createdAt)}</p>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export default RecentActivity
