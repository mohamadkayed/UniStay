import { useState } from 'react'
import { BadgeCheck, Heart, MapPin, Share2, TriangleAlert } from 'lucide-react'
import Button from '../../components/ui/Button'
import { GENDER_POLICIES, ROOM_TYPES } from '../../utils/constants'
import { formatDaysAgo, getDaysAgo } from '../../utils/formatDate'

// After this many days without the owner confirming, the availability may be out of date
const STALE_AFTER_DAYS = 30

const chipClasses = 'rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700'

function DormHeader({ dorm, showSaveButton, isSaved, onToggleSave }) {
  const [shareMessage, setShareMessage] = useState('')
  const isStale = getDaysAgo(dorm.lastConfirmedAt) > STALE_AFTER_DAYS

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareMessage('Link copied')
    } catch {
      setShareMessage('Could not copy the link')
    }
    setTimeout(() => setShareMessage(''), 2000)
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap gap-2">
          <span className={chipClasses}>{ROOM_TYPES.find((item) => item.value === dorm.roomType)?.label}</span>
          <span className={chipClasses}>{GENDER_POLICIES.find((item) => item.value === dorm.genderPolicy)?.label}</span>
          {dorm.availability === 'full' && <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">Currently full</span>}
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{dorm.title}</h1>

        <p className="mt-2 flex items-center gap-1.5 text-neutral-600">
          <MapPin size={16} aria-hidden="true" />
          {dorm.location.address}, {dorm.location.city}
        </p>

        {isStale ? (
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-800">
            <TriangleAlert size={16} aria-hidden="true" />
            Availability confirmed {formatDaysAgo(dorm.lastConfirmedAt)}. Ask the owner if it is still free.
          </p>
        ) : (
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-neutral-700">
            <BadgeCheck size={16} aria-hidden="true" />
            Availability confirmed {formatDaysAgo(dorm.lastConfirmedAt)}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {/* Screen readers hear "Link copied" when it appears */}
        <span role="status" className="text-sm font-medium text-neutral-600">{shareMessage}</span>
        <Button variant="secondary" onClick={handleShare}>
          <Share2 size={16} aria-hidden="true" />
          Share
        </Button>
        {showSaveButton && (
          <Button variant="secondary" onClick={() => onToggleSave(dorm._id)} aria-pressed={isSaved}>
            <Heart size={16} className={isSaved ? 'fill-black' : ''} aria-hidden="true" />
            {isSaved ? 'Saved' : 'Save'}
          </Button>
        )}
      </div>
    </div>
  )
}

export default DormHeader
