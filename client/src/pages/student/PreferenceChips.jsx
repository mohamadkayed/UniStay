import { AMENITIES, ROOM_TYPES } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'
import { t } from '../../utils/i18n'

// Shows the student which of their choices the ranking used
function PreferenceChips({ preferences, university }) {
  const { maxBudget, roomTypes = [], cities = [], amenities = [] } = preferences
  const chips = [
    ...(university ? [university.shortName || university.name] : []),
    t('Up to {0} / month', [formatPrice(maxBudget)]),
    ...ROOM_TYPES.filter((type) => roomTypes.includes(type.value)).map((type) => type.label),
    ...cities,
    ...AMENITIES.filter((amenity) => amenities.includes(amenity.value)).map((amenity) => amenity.label),
  ]

  return (
    <div className={[
      'flex',                // Flexbox layout
      'flex-wrap',           // Let children wrap to the next line
      'items-center',        // Center the children vertically
      'gap-2',               // Space between the children: 0.5rem
      'rounded-xl',          // Larger rounded corners
      'border',              // 1px border on all sides
      'border-neutral-200',  // Very light gray border
      'bg-white',            // White background
      'px-4',                // Space inside, left and right: 1rem
      'py-3',                // Space inside, top and bottom: 0.75rem
    ].join(' ')}>
      <span className="me-1 text-sm font-medium text-neutral-600">{t('Based on:')}</span>
      {chips.map((chip) => (
        <span key={chip} className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800">{chip}</span>
      ))}
    </div>
  )
}

export default PreferenceChips
