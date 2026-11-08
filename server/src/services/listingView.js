import { findActiveAmenities } from '../models/amenities.model.js'
import { findActiveRoomTypes } from '../models/roomTypes.model.js'
import { calculateCostSummary } from './cost.service.js'

// The database stores ids for room types and amenities, but the client uses short keys like 'single' and 'wifi'.
// These two maps translate in both directions.
export async function loadKeyMaps() {
  const [roomTypes, amenities] = await Promise.all([findActiveRoomTypes(), findActiveAmenities()])
  const toMaps = (items) => ({
    idToKey: new Map(items.map((item) => [item._id.toString(), item.key || item.name])),
    keyToId: new Map(items.map((item) => [item.key, item._id])),
  })
  return { roomTypes: toMaps(roomTypes), amenities: toMaps(amenities) }
}

// Only monthly costs: the client adds up everything in extraCosts, so a one-time cost would look like a monthly one
export function getMonthlyCosts(listing) {
  return (listing.extraCosts || []).filter((cost) => cost.frequency === 'monthly')
}

// A listing from the database → the "dorm" the client expects. adminFeedback and isSeed are internal, so they're left out.
export function toDorm(listing, keyMaps) {
  const { adminFeedback, isSeed, nearbyCampuses = [], ...fields } = listing // eslint-disable-line no-unused-vars
  const extraCosts = getMonthlyCosts(listing)

  return {
    ...fields,
    university: nearbyCampuses[0]?.campus, // The closest campus comes first
    roomType: keyMaps.roomTypes.idToKey.get(listing.roomType?.toString()),
    amenities: (listing.amenities || []).map((id) => keyMaps.amenities.idToKey.get(id.toString())).filter(Boolean),
    rules: listing.rules || [],
    photos: listing.photos || [],
    extraCosts,
    costSummary: calculateCostSummary({ rent: listing.rent, costs: extraCosts }),
  }
}
