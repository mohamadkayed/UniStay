import { useState } from 'react'
import { BadgeCheck, Heart, MapPin, Share2, TriangleAlert } from 'lucide-react'
import Button from '../../components/ui/Button'
import { GENDER_POLICIES, ROOM_TYPES, STALE_AFTER_DAYS } from '../../utils/constants'
import { formatDaysAgo, getDaysAgo } from '../../utils/formatDate'
import { t } from '../../utils/i18n'

const chipClasses = 'rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700'

// showShareButton: false in the owner's preview, where the page link is private
function DormHeader({ dorm, showSaveButton, isSaved, onToggleSave, showShareButton = true }) {
  const [shareMessage, setShareMessage] = useState('')
  const isStale = getDaysAgo(dorm.lastConfirmedAt) > STALE_AFTER_DAYS
  const roomType = ROOM_TYPES.find((item) => item.value === dorm.roomType)
  const genderPolicy = GENDER_POLICIES.find((item) => item.value === dorm.genderPolicy)
  // A draft may have only part of the address
  const address = [dorm.location?.address, t(dorm.location?.city)].filter(Boolean).join(', ')

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareMessage(t('Link copied'))
    } catch {
      setShareMessage(t('Could not copy the link'))
    }
    setTimeout(() => setShareMessage(''), 2000)
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap gap-2">
          {roomType && <span className={chipClasses}>{roomType.label}</span>}
          {genderPolicy && <span className={chipClasses}>{genderPolicy.label}</span>}
          {dorm.availability === 'full' && <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">{t('Currently full')}</span>}
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{dorm.title}</h1>

        {address && (
          <p className="mt-2 flex items-center gap-1.5 text-neutral-600">
            <MapPin size={16} aria-hidden="true" />
            {address}
          </p>
        )}

        {/* A listing that was never approved has no "last confirmed" date yet */}
        {!dorm.lastConfirmedAt ? null : isStale ? (
          <p className={[
            'mt-3',            // Space outside, top: 0.75rem
            'inline-flex',     // Flexbox, but sized to its content
            'items-center',    // Center the children vertically
            'gap-2',           // Space between the children: 0.5rem
            'rounded-lg',      // Rounded corners
            'bg-amber-50',     // Pale amber background
            'px-3',            // Space inside, left and right: 0.75rem
            'py-1.5',          // Space inside, top and bottom: 0.375rem
            'text-sm',         // Small text
            'font-medium',     // Medium-weight text
            'text-amber-800',  // Dark amber text
          ].join(' ')}>
            <TriangleAlert size={16} aria-hidden="true" />
           {t('Availability confirmed {0}. Ask the owner if it is still free.', [formatDaysAgo(dorm.lastConfirmedAt)])}
          </p>
        ) : (
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-neutral-700">
            <BadgeCheck size={16} aria-hidden="true" />
           {t('Availability confirmed {0}', [formatDaysAgo(dorm.lastConfirmedAt)])}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {/* Screen readers hear "Link copied" when it appears */}
        <span role="status" className="text-sm font-medium text-neutral-600">{shareMessage}</span>
        {showShareButton && (
          <Button variant="secondary" onClick={handleShare}>
            <Share2 size={16} aria-hidden="true" />
           {t('Share')}
          </Button>
        )}
        {showSaveButton && (
          <Button variant="secondary" onClick={() => onToggleSave(dorm._id)} aria-pressed={isSaved}>
            <Heart size={16} className={isSaved ? 'fill-black' : ''} aria-hidden="true" />
            {isSaved ? t('Saved') : t('Save')}
          </Button>
        )}
      </div>
    </div>
  )
}

export default DormHeader
