import { TRANSPORT_MODES } from './constants'
import { getDistanceKm } from './distance'
import { t } from './i18n'

export const MAX_DORMS_TO_COMPARE = 3
export const DEFAULT_TRIPS_PER_WEEK = 10 // 5 days × 2 ways
export const WEEKS_PER_MONTH = 4

// Above this, walking is shown but not suggested as the cheapest or best option
const MAX_WALK_MINUTES = 30

// Time = distance ÷ speed. Speed is in km per hour, so × 60 gives minutes.
export function estimateMinutes(km, speedKmh) {
  return Math.max(1, Math.round((km / speedKmh) * 60))
}

// Monthly cost = cost of one trip × trips per week × 4 weeks
export function estimateMonthlyCost(km, mode, tripsPerWeek) {
  const costPerTrip = mode.farePerTrip + mode.costPerKm * km
  return Math.round(costPerTrip * tripsPerWeek * WEEKS_PER_MONTH)
}

// 75 → "1 h 15 min"
export function formatMinutes(minutes) {
  if (minutes < 60) return `${minutes} min`
  const hours = Math.floor(minutes / 60)
  return minutes % 60 === 0 ? `${hours} h` : t('{0} h {1} min', [hours, minutes % 60])
}

// The fewest minutes wins. If two are equal, the cheaper one wins.
export function findFastestOption(options) {
  return options.reduce((best, option) => {
    const isBetter = option.minutes < best.minutes || (option.minutes === best.minutes && option.monthlyCost < best.monthlyCost)
    return isBetter ? option : best
  })
}

// The lowest cost wins among the practical options. If two are equal, the faster one wins.
export function findCheapestOption(options) {
  return options.filter((option) => option.isPractical).reduce((best, option) => {
    const isBetter = option.monthlyCost < best.monthlyCost || (option.monthlyCost === best.monthlyCost && option.minutes < best.minutes)
    return isBetter ? option : best
  })
}

// One row per dorm. Each row has one option per transport mode, and its best option (the cheapest).
export function buildCommuteRows(university, dorms, tripsPerWeek) {
  return dorms.map((dorm) => {
    const distanceKm = getDistanceKm(university, dorm.location)
    const options = TRANSPORT_MODES.map((mode) => {
      const minutes = estimateMinutes(distanceKm, mode.speedKmh)
      return {
        dormTitle: dorm.title,
        mode,
        minutes,
        monthlyCost: estimateMonthlyCost(distanceKm, mode, tripsPerWeek),
        isPractical: mode.value !== 'walk' || minutes <= MAX_WALK_MINUTES,
      }
    })
    return { dorm, distanceKm, options, bestOption: findCheapestOption(options) }
  })
}
