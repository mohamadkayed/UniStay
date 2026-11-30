import { CalendarCheck } from 'lucide-react'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import { STALE_AFTER_DAYS } from '../../../utils/constants'
import { formatDaysAgo, getDaysAgo } from '../../../utils/formatDate'
import { photoUrl } from '../../../utils/photoUrl'
import { t } from '../../../utils/i18n'

// One live listing: last confirmed, Available / Full, how many rooms are free, and its own Confirm button.
// choice = what the owner picked here ({ isAvailable, availableRooms }); the parent keeps it.
function AvailabilityRow({ listing, choice, isHighlighted, isSaving, error, onChange, onConfirm }) {
  const isStale = !listing.lastConfirmedAt || getDaysAgo(listing.lastConfirmedAt) > STALE_AFTER_DAYS
  const toggleClasses = (isActive) => `rounded-md px-4 py-2 text-sm font-semibold ${isActive ? 'bg-black text-white' : 'text-neutral-700 hover:bg-neutral-100'}`

  // Full means no free room. Switching back to Available starts at 1 free room.
  const setAvailable = (isAvailable) => {
    const rooms = Number(choice.availableRooms)
    onChange({ isAvailable, availableRooms: isAvailable ? String(Math.max(rooms, 1)) : '0' })
  }

  return (
    <li id={`listing-${listing._id}`} className={`flex flex-col gap-4 rounded-xl border bg-white p-4 xl:flex-row xl:items-center ${isHighlighted ? 'border-black ring-2 ring-black' : 'border-neutral-200'}`}>
      <img src={photoUrl(listing.photos[0]?.url)} alt="" className="h-28 w-full rounded-lg object-cover xl:h-20 xl:w-28" />

      <div className="min-w-0 flex-1">
        <h2 className="truncate font-bold">{listing.title}</h2>
        {/* Red after 30 days: students already see "ask the owner if it is still free" */}
        <p className={`mt-1 flex items-center gap-1.5 text-sm ${isStale ? 'font-semibold text-red-700' : 'text-neutral-500'}`}>
          <CalendarCheck size={15} aria-hidden="true" />
          {listing.lastConfirmedAt ? t('Last confirmed {0}', [formatDaysAgo(listing.lastConfirmedAt)]) : t('Never confirmed')}
        </p>
      </div>

      <div className="flex flex-wrap items-end gap-3">
        {/* Two buttons acting as one choice. aria-pressed tells screen readers which one is on. */}
        <div role="group" aria-label={t('Availability of {0}', [listing.title])} className="flex rounded-lg border border-neutral-200 bg-white p-1">
          <button type="button" aria-pressed={choice.isAvailable} onClick={() => setAvailable(true)} className={toggleClasses(choice.isAvailable)}>{t('Available')}</button>
          <button type="button" aria-pressed={!choice.isAvailable} onClick={() => setAvailable(false)} className={toggleClasses(!choice.isAvailable)}>{t('Full')}</button>
        </div>
        <div className="w-28">
          <Input id={`rooms-${listing._id}`} label={t('Free rooms')} type="number" min={0} max={listing.capacity || 20}
            value={choice.availableRooms} disabled={!choice.isAvailable} error={error}
            onChange={(event) => onChange({ availableRooms: event.target.value })} />
        </div>
        <Button onClick={onConfirm} isLoading={isSaving}>{t('Confirm')}</Button>
      </div>
    </li>
  )
}

export default AvailabilityRow
