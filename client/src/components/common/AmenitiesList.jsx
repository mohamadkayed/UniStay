import { Car, Check, CookingPot, ShieldCheck, Snowflake, Sofa, WashingMachine, Wifi, Zap } from 'lucide-react'
import { AMENITIES } from '../../utils/constants'

const amenityIcons = {
  wifi: Wifi,
  generator: Zap,
  ac: Snowflake,
  furnished: Sofa,
  laundry: WashingMachine,
  kitchen: CookingPot,
  parking: Car,
  security: ShieldCheck,
}

// amenities: list of values like ['wifi', 'ac'] → icon + label for each
function AmenitiesList({ amenities }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
      {amenities.map((value) => {
        // An amenity we don't know yet still shows, with a check icon and its raw value
        const Icon = amenityIcons[value] || Check
        const label = AMENITIES.find((item) => item.value === value)?.label || value
        return (
          <li key={value} className="flex items-center gap-3 text-sm font-medium">
            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-neutral-100">
              <Icon size={18} aria-hidden="true" />
            </span>
            {label}
          </li>
        )
      })}
    </ul>
  )
}

export default AmenitiesList
