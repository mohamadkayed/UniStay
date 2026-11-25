import { getInquiriesCollection } from '../models/inquiries.model.js'
import { getListingsCollection } from '../models/listings.model.js'
import { getReportsCollection } from '../models/reports.model.js'
import { getReviewsCollection } from '../models/reviews.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { findLatestVerificationRequest } from '../models/verificationRequests.model.js'
import { AppError } from '../utils/AppError.js'
import { escapeRegex } from '../utils/escapeRegex.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'

const USERS_PER_PAGE = 20

// Only these fields ever leave the server: never the password hash or passwordChangedAt
const SAFE_FIELDS = { fullName: 1, email: 1, phone: 1, role: 1, status: 1, gender: 1, createdAt: 1, suspendedReason: 1, suspendedAt: 1, 'ownerProfile.isVerified': 1 }

// The shape the client gets, the same for the list and the details panel
function toAdminUser(user) {
  const { ownerProfile, ...fields } = user
  return { ...fields, isVerified: user.role === 'owner' ? ownerProfile?.isVerified === true : null }
}

// query: search (name or email), role, status, page → { users, total, page, pages }, newest accounts first
export async function listUsers(query) {
  const { page, limit, skip } = readPage(query, USERS_PER_PAGE)
  const filter = {}
  if (query.role) filter.role = query.role
  if (query.status) filter.status = query.status
  if (query.search) {
    // "i" = ignore upper/lower case, so "rana" finds "Rana Haddad"
    const pattern = new RegExp(escapeRegex(query.search.trim()), 'i')
    filter.$or = [{ fullName: pattern }, { email: pattern }]
  }

  const users = getUsersCollection()
  const [found, total] = await Promise.all([
    users.find(filter).project(SAFE_FIELDS).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    users.countDocuments(filter),
  ])
  return { users: found.map(toAdminUser), ...pageInfo(total, page, limit) }
}

// The counts in the details panel. They depend on the role: an owner has listings, a student sends requests.
async function countActivity(user) {
  const reportsAgainst = getReportsCollection().countDocuments({ targetType: 'user', targetId: user._id })

  if (user.role === 'owner') {
    const listingIds = await getListingsCollection().find({ owner: user._id }).project({ _id: 1 }).map((listing) => listing._id).toArray()
    const [listings, requests, reviews, reports] = await Promise.all([
      listingIds.length,
      getInquiriesCollection().countDocuments({ owner: user._id }),
      getReviewsCollection().countDocuments({ listing: { $in: listingIds } }),
      reportsAgainst,
    ])
    return { listings, requests, reviews, reportsAgainst: reports }
  }

  const [requests, reviews, reports] = await Promise.all([
    getInquiriesCollection().countDocuments({ student: user._id }),
    getReviewsCollection().countDocuments({ student: user._id }),
    reportsAgainst,
  ])
  return { requests, reviews, reportsAgainst: reports }
}

// One user for the details panel: the safe fields + counts (+ the owner's verification status)
export async function getUserDetails(userId) {
  const user = await getUsersCollection().findOne({ _id: toObjectId(userId) }, { projection: SAFE_FIELDS })
  if (!user) throw new AppError('This user does not exist.', 404)

  const counts = await countActivity(user)
  const details = { ...toAdminUser(user), counts }
  if (user.role === 'owner') {
    // No request at all = the owner never asked to be verified
    details.verificationStatus = (await findLatestVerificationRequest(user._id))?.status || 'unverified'
  }
  return details
}
