import { Link } from 'react-router-dom'
import { BadgeCheck, ChevronRight, ClipboardList, Clock, Flag } from 'lucide-react'
import { t } from '../../../utils/i18n'

// The admin's to-do list: each queue with how many items wait in it, and a link to handle them.
// stats comes from GET /api/admin/stats.
function NeedsAction({ stats }) {
  const items = [
    { label: t('Listings waiting for review'), count: stats.listingsByStatus.pending, to: '/admin/moderation', Icon: ClipboardList },
    { label: t('Owners waiting for verification'), count: stats.pendingVerifications, to: '/admin/verifications', Icon: BadgeCheck },
    { label: t('Open reports'), count: stats.openReports, to: '/admin/reports', Icon: Flag },
    { label: t('Listings not confirmed for {0}+ days', [stats.freshness.staleDays]), count: stats.staleListings, to: '/admin/stale', Icon: Clock },
  ]
  const isAllDone = items.every((item) => item.count === 0)

  return (
    <section>
      <h2 className="text-xl font-bold">{t('Needs action')}</h2>
      {isAllDone && <p className="mt-1 text-sm text-neutral-600">{t('All caught up. Nothing is waiting for you.')}</p>}

      <ul className="mt-4 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
        {items.map(({ label, count, to, Icon }) => (
          <li key={to}>
            <Link to={to} className="flex items-center gap-3 p-4 hover:bg-neutral-50">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100">
                <Icon size={18} aria-hidden="true" />
              </span>
              {/* An empty queue is gray, so the eye goes to the ones with work */}
              <span className={`min-w-0 flex-1 font-medium ${count === 0 ? 'text-neutral-500' : ''}`}>{label}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-sm font-bold ${count > 0 ? 'bg-black text-white' : 'bg-neutral-100 text-neutral-500'}`}>
                {count}
              </span>
              <ChevronRight size={18} className="rtl:-scale-x-100 text-neutral-400" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>

      {/* The fixed freshness rules (server/src/utils/freshness.js), read-only */}
      <p className="mt-3 text-xs text-neutral-500">
       {t('A listing counts as stale after {0} days without the owner confirming, and it is hidden from search after {1} days.', [stats.freshness.staleDays, stats.freshness.hideDays])}
      </p>
    </section>
  )
}

export default NeedsAction
