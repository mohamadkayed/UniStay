import { Link } from 'react-router-dom'
import { CalendarCheck, MapPin, MessageSquare, Star } from 'lucide-react'
import Badge from '../../components/ui/Badge'
import { LISTING_STATUSES, STALE_AFTER_DAYS } from '../../utils/constants'
import { formatDaysAgo, getDaysAgo } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { photoUrl } from '../../utils/photoUrl'
import { plural, t } from '../../utils/i18n'

const linkClasses = 'inline-flex items-center rounded-lg border border-neutral-300 bg-white px-3 py-2 text-sm font-semibold text-neutral-900 hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-black'

// What the owner can do depends on the status. "delete" is a button (it opens a confirm window); the rest are links.
function getActions(listing) {
  const base = `/owner/listings/${listing._id}`
  const edit = { label: t('Edit'), to: `${base}/edit` }
  const preview = { label: t('Preview'), to: `${base}/preview` }
  const remove = { label: t('Delete'), isDelete: true }

  if (listing.status === 'draft') return [edit, preview, remove]
  if (listing.status === 'pending') return [preview]
  if (listing.status === 'approved') return [edit, { label: t('Confirm availability'), to: `/owner/availability?listing=${listing._id}` }, { label: t('View public page'), to: `/dorms/${listing._id}` }]
  if (listing.status === 'rejected') return [{ label: t('View feedback'), to: `${base}/feedback` }, edit, remove]
  return []
}

function OwnerListingCard({ listing, onDelete }) {
  const status = LISTING_STATUSES.find((item) => item.value === listing.status)
  const isApproved = listing.status === 'approved'
  const isStale = !listing.lastConfirmedAt || getDaysAgo(listing.lastConfirmedAt) > STALE_AFTER_DAYS

  return (
    <li className="flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white sm:flex-row">
      <img src={photoUrl(listing.photos[0]?.url)} alt="" className="h-44 w-full object-cover sm:h-auto sm:w-56 sm:shrink-0" />

      <div className="flex min-w-0 flex-1 flex-col gap-3 p-5">
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="truncate text-lg font-bold">{listing.title}</h2>
            {listing.location?.city && (
              <p className="flex items-center gap-1 text-sm text-neutral-500"><MapPin size={14} aria-hidden="true" />{listing.location.city}</p>
            )}
          </div>
          <div className="flex flex-wrap gap-2">
            <Badge variant={status?.badge}>{status?.label || listing.status}</Badge>
            {/* Available or full only matters for a listing students can see */}
            {isApproved && <Badge variant={listing.isAvailable ? 'success' : 'neutral'}>{listing.isAvailable ? t('Available') : t('Full')}</Badge>}
            {listing.isHidden && <Badge variant="danger">{t('Hidden by admin')}</Badge>}
          </div>
        </div>

        {/* Students can't find it until an admin shows it again, so the owner must know why */}
        {listing.isHidden && listing.hiddenReason && (
          <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-800">{t('Hidden from search: {0}', [listing.hiddenReason])}</p>
        )}

        <p className="text-sm">
          {listing.rent !== undefined ? <><span className="text-lg font-extrabold">{formatPrice(listing.rent)}</span> {t('/ month')}</> : <span className="text-neutral-500">{t('No rent yet')}</span>}
        </p>

        <ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-600">
          <li className="flex items-center gap-1.5"><MessageSquare size={15} aria-hidden="true" />{plural(listing.requestCount, '1 inquiry', '{0} inquiries')}</li>
          <li className="flex items-center gap-1.5">
            <Star size={15} aria-hidden="true" />
            {listing.avgRating ? `${listing.avgRating} (${listing.reviewCount})` : t('No reviews yet')}
          </li>
          {isApproved && (
            // Out of date: bold, so the owner notices it
            <li className={`flex items-center gap-1.5 ${isStale ? 'font-semibold text-black' : ''}`}>
              <CalendarCheck size={15} aria-hidden="true" />
              {listing.lastConfirmedAt ? t('Confirmed {0}', [formatDaysAgo(listing.lastConfirmedAt)]) : t('Never confirmed')}
            </li>
          )}
        </ul>

        <div className="mt-auto flex flex-wrap gap-2 pt-1">
          {getActions(listing).map((action) => (
            action.isDelete
              ? <button key={action.label} type="button" onClick={() => onDelete(listing)} className={`${linkClasses} text-red-700`}>{action.label}</button>
              : <Link key={action.label} to={action.to} className={linkClasses}>{action.label}</Link>
          ))}
        </div>
      </div>
    </li>
  )
}

export default OwnerListingCard
