import { findActiveCampuses } from '../models/campuses.model.js'
import { AppError } from '../utils/AppError.js'
import { getDistanceKm } from '../utils/distance.js'
import { findNearbyCampuses } from '../utils/nearbyCampuses.js'
import { toObjectId } from '../utils/objectId.js'
import { calculateMonthlyTotal } from './cost.service.js'
import { keysToIds, loadKeyMaps } from './listingView.js'

// Copied from the body as they are (express-validator already checked their type and range)
const SIMPLE_FIELDS = ['title', 'description', 'propertyType', 'genderPolicy', 'rent', 'deposit', 'capacity', 'availableRooms', 'minLeaseMonths', 'rules']

// The owner's chosen university comes first: the client shows nearbyCampuses[0] as "the" university.
// The other campuses within 15 km follow, so the dorm is found from their searches too.
async function buildNearbyCampuses(universityId, location) {
  const campuses = await findActiveCampuses()
  // Distances need the map position. Without it, only the chosen university is saved.
  const hasPosition = location?.lat !== undefined && location?.lng !== undefined
  const nearby = hasPosition ? findNearbyCampuses(location, campuses) : []
  if (!universityId) return nearby

  const chosen = campuses.find((campus) => campus._id.equals(universityId))
  if (!chosen) throw new AppError('Please check the highlighted fields.', 400, { university: 'Choose a university from the list' })
  const first = { campus: chosen._id }
  if (hasPosition) first.distanceKm = getDistanceKm(chosen.location, location)
  return [first, ...nearby.filter((item) => !item.campus.equals(chosen._id))]
}

// body (what the form sends) → the changes to save in MongoDB.
// Only the fields we know are copied, so "status" or "owner" in the body changes nothing.
export async function buildChanges(body, listing = {}) {
  const changes = {}
  SIMPLE_FIELDS.forEach((field) => {
    if (body[field] !== undefined) changes[field] = body[field]
  })

  if (body.availableFrom) changes.availableFrom = new Date(`${body.availableFrom}T00:00:00.000Z`)
  if (body.bathroom !== undefined) changes.bathroom = body.bathroom

  // Rebuilt item by item, so extra keys inside a cost are not saved
  if (body.extraCosts !== undefined) changes.extraCosts = body.extraCosts.map(({ name, amount, frequency }) => ({ name, amount, frequency }))

  // The client sends keys ('single', 'wifi'); the database stores ids. An unknown key is a 400.
  const keyMaps = await loadKeyMaps()
  if (body.roomType !== undefined) [changes.roomType] = keysToIds([body.roomType], keyMaps.roomTypes.keyToId, 'roomType')
  if (body.amenities !== undefined) changes.amenities = keysToIds(body.amenities, keyMaps.amenities.keyToId, 'amenities')

  if (body.location !== undefined) {
    // Only the parts that were sent: MongoDB would save a missing part as null, which the rules refuse
    const { address, city, lat, lng } = body.location
    changes.location = Object.fromEntries(Object.entries({ address, city, lat, lng }).filter(([, value]) => value !== undefined))
  }
  // A new location or university means the list of nearby campuses must be worked out again
  if (body.location !== undefined || body.university !== undefined) {
    const universityId = body.university ? toObjectId(body.university) : listing.nearbyCampuses?.[0]?.campus
    changes.nearbyCampuses = await buildNearbyCampuses(universityId, changes.location || listing.location)
  }

  // Saved on the listing so search can sort by the true total. Uses the new values, or the old ones if unchanged.
  const rent = changes.rent ?? listing.rent
  const extraCosts = changes.extraCosts ?? listing.extraCosts ?? []
  if (rent !== undefined) changes.totalMonthlyCost = calculateMonthlyTotal({ rent, costs: extraCosts.filter((cost) => cost.frequency === 'monthly') })

  return { changes, keyMaps }
}

