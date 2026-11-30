import { Link } from 'react-router-dom'
import { BedDouble, Heart, MapPin, Navigation, Star } from 'lucide-react'
import { calculateMonthlyTotal } from '../../utils/calculateCost'
import { formatPrice } from '../../utils/formatPrice'
import { GENDER_POLICIES, ROOM_TYPES } from '../../utils/constants'
import { photoUrl } from '../../utils/photoUrl'
import { t } from '../../utils/i18n'

// Finds the label of a value in a constants list, e.g. 'girls' → 'Girls only'
function getLabel(list, value) {
  return list.find((item) => item.value === value)?.label || value
}

// dorm uses the ERD "listings" fields. distanceKm is only there when a university is selected.
// showSaveButton / isSaved / onToggleSave control the heart button.
// matchScore, reasons and warning (e.g. "Over your budget by $50") are only passed on recommended dorms.
// className and children let a page add a ring or its own buttons at the bottom of the card.
function DormCard({ dorm, universityName, showSaveButton = false, isSaved = false, onToggleSave, matchScore, reasons = [], warning, className = '', children }) {
  const coverUrl = photoUrl(dorm.photos?.[0]?.url)
  const monthlyTotal = calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts })

  return (
    // "relative" + the title link's "after:inset-0" make the whole card clickable, while the heart stays its own button
    <article className={`relative flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow hover:shadow-md ${className}`}>
      <div className="relative h-48 bg-neutral-100">
        <img src={coverUrl} alt={dorm.title} loading="lazy" className="h-full w-full object-cover" />
        <span className={[
          'absolute',          // Place it freely inside its parent
          'start-3',            // Distance from the left: 0.75rem
          'top-3',             // Distance from the top: 0.75rem
          'rounded-full',      // Fully round, like a circle or pill
          'bg-white',          // White background
          'px-3',              // Space inside, left and right: 0.75rem
          'py-1',              // Space inside, top and bottom: 0.25rem
          'text-xs',           // Extra small text
          'font-semibold',     // Semi-bold text
          'text-neutral-700',  // Dark gray text
        ].join(' ')}>
          {getLabel(GENDER_POLICIES, dorm.genderPolicy)}
        </span>
        {matchScore !== undefined && (
          <span className={[
            'absolute',       // Place it freely inside its parent
            'bottom-3',       // Distance from the bottom: 0.75rem
            'start-3',         // Distance from the left: 0.75rem
            'rounded-full',   // Fully round, like a circle or pill
            'bg-black',       // Black background
            'px-3',           // Space inside, left and right: 0.75rem
            'py-1',           // Space inside, top and bottom: 0.25rem
            'text-xs',        // Extra small text
            'font-semibold',  // Semi-bold text
            'text-white',     // White text
          ].join(' ')}>{t('{0}% match', [matchScore])}</span>
        )}
        {showSaveButton && (
          <button
            type="button"
            onClick={() => onToggleSave(dorm._id)}
            aria-label={isSaved ? t('Remove {0} from saved', [dorm.title]) : t('Save {0}', [dorm.title])}
            aria-pressed={isSaved}
            className={[
              'absolute',              // Place it freely inside its parent
              'end-3',               // Distance from the right: 0.75rem
              'top-3',                 // Distance from the top: 0.75rem
              'z-10',                  // Stacking order 10, higher goes on top
              'flex',                  // Flexbox layout
              'h-10',                  // Height: 2.5rem
              'w-10',                  // Width: 2.5rem
              'items-center',          // Center the children vertically
              'justify-center',        // Center the children horizontally
              'rounded-full',          // Fully round, like a circle or pill
              'bg-white',              // White background
              'hover:bg-neutral-100',  // On hover: light gray background
            ].join(' ')}
          >
            <Heart size={18} className={isSaved ? 'fill-black' : ''} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center justify-between gap-2 text-sm text-neutral-500">
          <span className="flex items-center gap-1.5">
            <BedDouble size={15} aria-hidden="true" />
            {getLabel(ROOM_TYPES, dorm.roomType)}
          </span>
          {dorm.ratingAvg && (
            <span className="flex items-center gap-1 font-semibold text-black">
              <Star size={14} className="fill-black" aria-hidden="true" />
              {dorm.ratingAvg}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold tracking-tight">
          <Link to={`/dorms/${dorm._id}`} className="after:absolute after:inset-0 hover:underline">
            {dorm.title}
          </Link>
        </h3>

        <p className="flex items-center gap-1.5 text-sm text-neutral-500">
          <MapPin size={15} aria-hidden="true" />
          {dorm.location.address}, {t(dorm.location.city)}
        </p>
        {dorm.distanceKm !== undefined && universityName && (
          <p className="flex items-center gap-1.5 text-sm font-medium text-neutral-700">
            <Navigation size={15} aria-hidden="true" />
            {t('{0} km from {1}', [dorm.distanceKm, universityName])}
          </p>
        )}

        {(reasons.length > 0 || warning) && (
          <ul className="flex flex-wrap gap-1.5 pb-2">
            {/* The warning comes first and looks different (black outline), so it is never missed */}
            {warning && <li className="rounded-full border border-black px-2.5 py-1 text-xs font-semibold">{warning}</li>}
            {reasons.slice(0, 3).map((reason) => (
              <li key={reason} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700">{reason}</li>
            ))}
          </ul>
        )}

        <div className="mt-auto border-t border-neutral-100 pt-4">
          <p className="whitespace-nowrap">
            <span className="text-2xl font-extrabold tracking-tight">{formatPrice(dorm.rent)}</span>
            <span className="text-sm text-neutral-500"> {t('/ month rent')}</span>
          </p>
          <p className="mt-1 text-sm font-semibold text-neutral-700">{t('≈ {0}/month all-in', [formatPrice(monthlyTotal)])}</p>
        </div>

        {/* z-10 lifts the buttons above the title link that covers the whole card */}
        {children && <div className="relative z-10 border-t border-neutral-100 pt-3">{children}</div>}
      </div>
    </article>
  )
}

export default DormCard
