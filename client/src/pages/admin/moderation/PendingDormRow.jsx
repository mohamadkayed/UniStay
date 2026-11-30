import { Link } from 'react-router-dom'
import { BadgeCheck, ChevronRight, MapPin, RotateCcw } from 'lucide-react'
import Badge from '../../../components/ui/Badge'
import { ROOM_TYPES } from '../../../utils/constants'
import { formatDaysAgo } from '../../../utils/formatDate'
import { formatPrice } from '../../../utils/formatPrice'
import { photoUrl } from '../../../utils/photoUrl'
import { t } from '../../../utils/i18n'

// One listing in the queue. The whole row is a link to its review page.
function PendingDormRow({ listing }) {
  const roomType = ROOM_TYPES.find((item) => item.value === listing.roomType)

  return (
    <li>
      <Link
        to={`/admin/moderation/${listing._id}`}
        className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-3 hover:border-neutral-400 focus:outline-none focus-visible:ring-2 focus-visible:ring-black sm:p-4"
      >
        <img src={photoUrl(listing.photo?.url)} alt="" className="h-20 w-20 shrink-0 rounded-lg object-cover sm:h-24 sm:w-32" />

        <div className="min-w-0 flex-1 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="truncate font-bold">{listing.title}</h2>
            {/* An admin saw it before: check that the old feedback was fixed */}
            {listing.isResubmitted && <Badge variant="warning"><RotateCcw size={12} className="me-1" aria-hidden="true" />{t('Resubmitted')}</Badge>}
          </div>
          <p className="flex flex-wrap items-center gap-x-1 text-sm text-neutral-600">
            {listing.owner.fullName}
            {listing.owner.isVerified
              ? <span className="inline-flex items-center gap-0.5 font-medium text-neutral-900"><BadgeCheck size={14} aria-hidden="true" />{t('Verified')}</span>
              : <span className="text-neutral-400">{t('· not verified')}</span>}
          </p>
          <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm text-neutral-600">
            {listing.city && <span className="inline-flex items-center gap-1"><MapPin size={14} aria-hidden="true" />{t(listing.city)}</span>}
            {listing.rent > 0 && <span><span className="font-bold text-neutral-900">{formatPrice(listing.rent)}</span> {t('/ month')}</span>}
            {roomType && <span>{roomType.label}</span>}
          </p>
        </div>

        <div className="hidden shrink-0 text-end text-sm sm:block">
          <p className="text-neutral-500">{t('Submitted')}</p>
          <p className="font-semibold">{formatDaysAgo(listing.submittedAt)}</p>
        </div>
        <ChevronRight size={20} className="rtl:-scale-x-100 shrink-0 text-neutral-400" aria-hidden="true" />
      </Link>
      {/* On phones the date goes under the card, so the row stays readable */}
      <p className="mt-1 px-1 text-xs text-neutral-500 sm:hidden">{t('Submitted {0}', [formatDaysAgo(listing.submittedAt)])}</p>
    </li>
  )
}

export default PendingDormRow
