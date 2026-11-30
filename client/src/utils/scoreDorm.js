import { calculateMonthlyTotal } from './calculateCost'
import { getDistanceKm } from './distance'
import { POLICY_FOR_GENDER } from './constants'
import { formatPrice } from './formatPrice'
import { getDaysAgo } from './formatDate'
import { t } from './i18n'

// The points add up to 100, so the score reads as a percentage match
const WEIGHTS = {
  budget: 35, // The biggest weight: students choose UniStay to find a home they can afford
  distance: 25, // Second: being close saves time and transport money every day
  roomType: 15, // Matters, but a student can often accept another room type
  amenities: 15, // Same as room type: nice to have, rarely a deal breaker
  freshness: 10, // The smallest: a recently confirmed listing is more likely to be correct
}

const OVER_BUDGET_LIMIT = 1.2 // Up to 20% over budget still gets half the points

// Every dorm is boys only or girls only, so it must match the student's gender
function canLiveThere(dorm, gender) {
  return dorm.genderPolicy === POLICY_FOR_GENDER[gender]
}

// Closer means more points, out of WEIGHTS.distance
function getDistancePoints(km) {
  if (km <= 1) return 25
  if (km <= 3) return 18
  if (km <= 5) return 10
  if (km <= 10) return 5
  return 0
}

// A missing budget means we know nothing about what the student can pay, so we can't score yet
export function hasHousingPreferences(profile) {
  return Boolean(profile.preferences?.maxBudget)
}

// Returns { score, reasons, warning }, or null when the student can't live there (wrong gender) or the dorm is full.
// Reasons go from the biggest weight to the smallest, so the first ones are the strongest.
// warning is set when the dorm costs more than the budget, so a high score never hides that.
export function scoreDorm(dorm, profile, university) {
  if (!canLiveThere(dorm, profile.gender) || dorm.availability === 'full') return null

  const { maxBudget, roomTypes = [], amenities = [] } = profile.preferences
  const reasons = []
  let warning = ''
  let score = 0

  // Budget uses the true monthly cost (rent + extras), not only the rent
  const monthlyTotal = calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts })
  if (monthlyTotal <= maxBudget) {
    score += WEIGHTS.budget
    reasons.push(t('Within your budget'))
  } else {
    warning = t('Over your budget by {0}', [formatPrice(monthlyTotal - maxBudget)])
    if (monthlyTotal <= maxBudget * OVER_BUDGET_LIMIT) score += Math.round(WEIGHTS.budget / 2)
  }

  if (university) {
    const km = getDistanceKm(university, dorm.location)
    const distancePoints = getDistancePoints(km)
    score += distancePoints
    if (distancePoints > 0) reasons.push(t('{0} km from {1}', [km, university.shortName || university.name]))
  }

  // No preference chosen means any room type or amenity list is fine, so full points but no reason to show
  if (roomTypes.length === 0) {
    score += WEIGHTS.roomType
  } else if (roomTypes.includes(dorm.roomType)) {
    score += WEIGHTS.roomType
    reasons.push(t('Your preferred room type'))
  }

  const matchedAmenities = amenities.filter((amenity) => dorm.amenities.includes(amenity)).length
  if (amenities.length === 0) {
    score += WEIGHTS.amenities
  } else {
    score += Math.round((matchedAmenities / amenities.length) * WEIGHTS.amenities)
    if (matchedAmenities === amenities.length) reasons.push(t('Has all your amenities'))
    else if (matchedAmenities > 0) reasons.push(t('Has {0} of {1} amenities', [matchedAmenities, amenities.length]))
  }

  const daysSinceConfirmed = getDaysAgo(dorm.lastConfirmedAt)
  if (daysSinceConfirmed <= 7) {
    score += WEIGHTS.freshness
    reasons.push(t('Confirmed this week'))
  } else if (daysSinceConfirmed <= 30) {
    score += Math.round(WEIGHTS.freshness / 2)
    reasons.push(t('Confirmed this month'))
  }

  return { score, reasons, warning }
}

// Scores every dorm, removes the excluded ones and puts the best first.
// Each item is { dorm, score, reasons, warning }.
export function rankDorms(dorms, profile, university) {
  const ranked = []
  dorms.forEach((dorm) => {
    const result = scoreDorm(dorm, profile, university)
    if (result) ranked.push({ dorm, ...result })
  })
  return ranked.sort((first, second) => second.score - first.score)
}
