import { Link } from 'react-router-dom'
import { CalendarClock, ChevronRight, CircleAlert } from 'lucide-react'
import { STALE_AFTER_DAYS } from '../../utils/constants'
import { formatDaysAgo, getDaysAgo } from '../../utils/formatDate'

// "Never" counts as out of date too, so a listing without a date is never missed
function isStale(listing) {
  return !listing.lastConfirmedAt || getDaysAgo(listing.lastConfirmedAt) > STALE_AFTER_DAYS
}

// The admin's latest rejection message (the server sends adminFeedback newest first)
function getLastFeedback(listing) {
  return listing.adminFeedback.find((entry) => entry.status === 'rejected')?.message || 'The admin asked for changes.'
}

// Things the owner should fix: rejected listings, and live listings whose availability is out of date
function NeedsAttention({ listings }) {
  const rejected = listings.filter((listing) => listing.status === 'rejected')
  const stale = listings.filter((listing) => listing.status === 'approved' && isStale(listing))

  // Each item: where it links to, its icon, and the two lines of text
  const items = [
    ...rejected.map((listing) => ({
      key: `rejected-${listing._id}`,
      to: `/owner/listings/${listing._id}/feedback`,
      Icon: CircleAlert,
      title: `${listing.title} was rejected`,
      detail: getLastFeedback(listing),
    })),
    ...stale.map((listing) => ({
      key: `stale-${listing._id}`,
      to: `/owner/availability?listing=${listing._id}`,
      Icon: CalendarClock,
      title: `Confirm availability for ${listing.title}`,
      detail: listing.lastConfirmedAt ? `Last confirmed ${formatDaysAgo(listing.lastConfirmedAt)}` : 'Never confirmed',
    })),
  ]

  return (
    <section>
      <h2 className="text-xl font-bold">Needs your attention</h2>

      {items.length === 0 ? (
        <p className="mt-4 rounded-xl border border-neutral-200 bg-white p-5 text-sm text-neutral-600">
          Nothing to fix. All your listings are up to date.
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-neutral-100 rounded-xl border border-neutral-200 bg-white">
          {items.map((item) => (
            <li key={item.key}>
              <Link to={item.to} className="flex items-center gap-4 p-4 hover:bg-neutral-50">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-neutral-100">
                  <item.Icon size={20} aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{item.title}</span>
                  <span className="block truncate text-sm text-neutral-500">{item.detail}</span>
                </span>
                <ChevronRight size={18} className="shrink-0 text-neutral-400" aria-hidden="true" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}

export default NeedsAttention
