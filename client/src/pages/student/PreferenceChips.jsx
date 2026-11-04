import { AMENITIES, ROOM_TYPES } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'

// Shows the student which of their choices the ranking used
function PreferenceChips({ preferences, university }) {
  const { maxBudget, roomTypes = [], cities = [], amenities = [] } = preferences
  const chips = [
    ...(university ? [university.shortName || university.name] : []),
    `Up to ${formatPrice(maxBudget)} / month`,
    ...ROOM_TYPES.filter((type) => roomTypes.includes(type.value)).map((type) => type.label),
    ...cities,
    ...AMENITIES.filter((amenity) => amenities.includes(amenity.value)).map((amenity) => amenity.label),
  ]

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-neutral-200 bg-white px-4 py-3">
      <span className="mr-1 text-sm font-medium text-neutral-600">Based on:</span>
      {chips.map((chip) => (
        <span key={chip} className="rounded-full bg-neutral-100 px-3 py-1 text-xs font-medium text-neutral-800">{chip}</span>
      ))}
    </div>
  )
}

export default PreferenceChips
