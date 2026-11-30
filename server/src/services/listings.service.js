import { getCampusesCollection } from '../models/campuses.model.js'
import { APPROVED_STATUS, findApprovedListingById, getListingsCollection } from '../models/listings.model.js'
import { findUserById } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { getDistanceKm } from '../utils/distance.js'
import { daysAgo, HIDE_DAYS } from '../utils/freshness.js'
import { toObjectId } from '../utils/objectId.js'
import { loadKeyMaps, toDorm } from './listingView.js'
import { getRatingSummary } from './reviews.service.js'

const DEFAULT_LIMIT = 12
const MAX_LIMIT = 50

// lastConfirmedAt is what the client calls "Recently confirmed". _id keeps the order stable between pages.
const SORTS = {
  price_asc: { rent: 1, _id: 1 },
  price_desc: { rent: -1, _id: 1 },
  newest: { lastConfirmedAt: -1, _id: 1 },
  total_asc: { totalMonthlyCost: 1, _id: 1 },
  rating: { ratingAvg: -1, _id: 1 },
}

// Returns the MongoDB filter, or null when a key doesn't exist, which means nothing can match
function buildFilter(query, campusId, keyMaps) {
  // Not hidden by the admin, and confirmed by the owner in the last HIDE_DAYS days (older ones come back when the owner confirms)
  const filter = { status: APPROVED_STATUS, isHidden: { $ne: true }, lastConfirmedAt: { $gte: daysAgo(HIDE_DAYS) } }
  // A full dorm can't take anyone, so search hides it by default. Its own page still opens from a saved link.
  if (query.showFull !== 'true') filter.availability = 'available'

  if (campusId) filter['nearbyCampuses.campus'] = campusId
  // Only dorms within this distance of the chosen university (the distance is saved per campus)
  if (campusId && query.maxDistanceKm) {
    delete filter['nearbyCampuses.campus']
    filter.nearbyCampuses = { $elemMatch: { campus: campusId, distanceKm: { $lte: Number(query.maxDistanceKm) } } }
  }
  if (query.maxTotal) filter.totalMonthlyCost = { $lte: Number(query.maxTotal) }
  if (query.city) filter['location.city'] = query.city
  if (query.gender) filter.genderPolicy = query.gender

  if (query.minRent || query.maxRent) {
    filter.rent = {}
    if (query.minRent) filter.rent.$gte = Number(query.minRent)
    if (query.maxRent) filter.rent.$lte = Number(query.maxRent)
  }

  if (query.roomType) {
    filter.roomType = keyMaps.roomTypes.keyToId.get(query.roomType)
    if (!filter.roomType) return null
  }

  if (query.amenities) {
    const amenityIds = query.amenities.split(',').filter(Boolean).map((key) => keyMaps.amenities.keyToId.get(key))
    if (amenityIds.includes(undefined)) return null
    // $all: the listing must have every chosen amenity, not just one of them
    filter.amenities = { $all: amenityIds }
  }

  return filter
}

// Straight-line km (Haversine) from the campus to the dorm. No routing API.
function addDistance(listing, campus) {
  return { ...listing, distanceKm: getDistanceKm(campus.location, listing.location) }
}

// Steps: read page and limit -> build the MongoDB filter -> sort -> cut one page -> count the total
export async function searchDorms(query) {
  const page = Number(query.page) || 1
  const limit = Math.min(Number(query.limit) || DEFAULT_LIMIT, MAX_LIMIT)
  const emptyResult = { dorms: [], total: 0, page, pages: 1, limit, totalPages: 1 }

  const keyMaps = await loadKeyMaps()
  const campusId = query.university ? toObjectId(query.university) : null
  const campus = campusId ? await getCampusesCollection().findOne({ _id: campusId }) : null
  if (campusId && !campus) return emptyResult

  const filter = buildFilter(query, campusId, keyMaps)
  if (!filter) return emptyResult

  const listings = getListingsCollection()
  const start = (page - 1) * limit // how many results to skip: page 2 with limit 9 skips 9
  let found

  if (query.sort === 'distance' && campus) {
    // MongoDB can't sort by a distance we calculate here, so we load every match, sort in JavaScript, then cut one page.
    // Loading them all would be slow with millions of listings, but this project has a few hundred at most.
    const matches = await listings.find(filter).toArray()
    found = matches
      .map((listing) => addDistance(listing, campus))
      .sort((first, second) => first.distanceKm - second.distanceKm)
      .slice(start, start + limit)
  } else {
    found = await listings.find(filter).sort(SORTS[query.sort] || SORTS.newest).skip(start).limit(limit).toArray()
    if (campus) found = found.map((listing) => addDistance(listing, campus))
  }

  const total = await listings.countDocuments(filter)
  return {
    dorms: found.map((listing) => toDorm(listing, keyMaps)),
    total,
    page,
    pages: Math.max(1, Math.ceil(total / limit)),
    limit,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  }
}

export async function getDormDetails(id) {
  // toObjectId gives a 400 for a broken id; a missing or not approved dorm gives 404
  const listing = await findApprovedListingById(toObjectId(id))
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)

  // A second query, not $lookup: it's one easy line, and we choose which owner fields leave the server.
  // No phone: this route is public, and the phone is only shared in the request thread once accepted.
  const [owner, ratings, keyMaps] = await Promise.all([findUserById(listing.owner), getRatingSummary(listing._id), loadKeyMaps()])

  return {
    ...toDorm(listing, keyMaps),
    ratingAvg: ratings.average,
    ratings,
    // Distance to every nearby campus: the mobile Commute section shows one tile for each
    nearbyCampuses: listing.nearbyCampuses || [],
    owner: {
      _id: listing.owner, // the mobile report sheet needs it
      fullName: owner?.fullName,
      isVerified: owner?.ownerProfile?.isVerified === true,
      bio: owner?.ownerProfile?.bio || '',
      contactHours: owner?.ownerProfile?.contactHours || '',
      createdAt: owner?.createdAt,
    },
  }
}
