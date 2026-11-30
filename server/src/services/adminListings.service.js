import { getListingsCollection } from '../models/listings.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { findDocumentFile } from '../utils/documentUpload.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'
import { loadKeyMaps } from './listingView.js'
import { logAction } from './log.service.js'
import { notifySafely } from './notification.service.js'
import { toOwnerListing } from './ownerListings.service.js'

const PER_PAGE = 20
const PENDING = { status: 'pending' }
// Oldest submitted first: first come, first served. _id breaks ties, so the order never jumps around.
const QUEUE_ORDER = { submittedAt: 1, _id: 1 }
const APPROVED_MESSAGE = 'Your listing was approved and is now live. Students can see it in the search.'

// A listing that already has an entry in adminFeedback was seen by an admin before (rejected, or edited while live),
// so this time is a "resubmission": the admin should check that the old feedback was fixed.
function isResubmitted(listing) {
  return (listing.adminFeedback || []).length > 0
}

// One query for all the owners of a page (not one per listing). Resolves to a Map: owner id → owner.
async function loadOwners(ownerIds) {
  const owners = await getUsersCollection()
    .find({ _id: { $in: ownerIds } })
    .project({ fullName: 1, email: 1, phone: 1, status: 1, createdAt: 1, ownerProfile: 1 })
    .toArray()
  return new Map(owners.map((owner) => [String(owner._id), owner]))
}

// What the admin sees about the owner. Phone and email are fine here: only admins call these routes.
function toOwnerSummary(owner, ownerId) {
  if (!owner) return { _id: ownerId, fullName: 'Deleted user', isVerified: false }
  return {
    _id: owner._id,
    fullName: owner.fullName,
    email: owner.email,
    phone: owner.phone,
    status: owner.status,
    createdAt: owner.createdAt,
    isVerified: owner.ownerProfile?.isVerified === true,
    bio: owner.ownerProfile?.bio || '',
    contactHours: owner.ownerProfile?.contactHours || '',
  }
}

// The queue: { listings: [{ _id, title, photo, city, rent, roomType, submittedAt, isResubmitted, owner }], total, page, pages }
export async function listPendingListings(query) {
  const { page, limit, skip } = readPage(query, PER_PAGE)
  const listings = getListingsCollection()
  const [found, total, keyMaps] = await Promise.all([
    listings.find(PENDING).sort(QUEUE_ORDER).skip(skip).limit(limit).toArray(),
    listings.countDocuments(PENDING),
    loadKeyMaps(),
  ])
  const owners = await loadOwners(found.map((listing) => listing.owner))

  return {
    listings: found.map((listing) => {
      const owner = owners.get(String(listing.owner))
      return {
        _id: listing._id,
        title: listing.title,
        photo: listing.photos?.[0] || null,
        city: listing.location?.city || '',
        rent: listing.rent,
        roomType: keyMaps.roomTypes.idToKey.get(listing.roomType?.toString()),
        submittedAt: listing.submittedAt || listing.createdAt,
        isResubmitted: isResubmitted(listing),
        owner: { _id: listing.owner, fullName: owner?.fullName || 'Deleted user', isVerified: owner?.ownerProfile?.isVerified === true },
      }
    }),
    ...pageInfo(total, page, limit),
  }
}

// One listing in any status, the way the owner's preview shows it (+ adminFeedback newest first), with its owner
export async function getListingForAdmin(listingId) {
  const listing = await getListingsCollection().findOne({ _id: toObjectId(listingId) })
  if (!listing) throw new AppError('This listing does not exist.', 404)
  const [keyMaps, owners] = await Promise.all([loadKeyMaps(), loadOwners([listing.owner])])
  return {
    ...toOwnerListing(listing, keyMaps),
    isResubmitted: isResubmitted(listing),
    owner: toOwnerSummary(owners.get(String(listing.owner)), listing.owner),
  }
}

// Where the listing's proof is on the disk, for res.sendFile. The name comes from our database, and it is
// checked again so a bad value can never point outside the private folder.
export async function getProofFile(listingId) {
  const listing = await getListingsCollection().findOne({ _id: toObjectId(listingId) }, { projection: { proofDocument: 1 } })
  const fileName = listing?.proofDocument?.url
  if (!fileName) throw new AppError('This listing has no proof document.', 404)
  return { filePath: findDocumentFile(fileName), downloadName: listing.proofDocument.name || fileName }
}

// The oldest listing still waiting, so the admin goes straight to the next one. null when the queue is empty.
async function findNextPendingId() {
  const next = await getListingsCollection().findOne(PENDING, { sort: QUEUE_ORDER, projection: { _id: 1 } })
  return next?._id || null
}

// decision: 'approved' (goes live) or 'rejected' (the owner reads the message and fixes the listing).
// Resolves to { status, nextListingId }.
export async function reviewListing(admin, listingId, { decision, message = '' }) {
  const listing = await getListingsCollection().findOne({ _id: toObjectId(listingId) })
  if (!listing) throw new AppError('This listing does not exist.', 404)
  if (listing.status !== 'pending') throw new AppError(`Only pending listings can be reviewed. This one is ${listing.status}.`, 400)

  const isApproved = decision === 'approved'
  const owner = await getUsersCollection().findOne({ _id: listing.owner }, { projection: { status: 1 } })
  // A suspended owner's listings are hidden, so approving one would put it live behind the suspension
  if (isApproved && owner?.status === 'suspended') throw new AppError('The owner is suspended, so this listing can\'t go live. Reject it or reactivate the owner first.', 400)

  const now = new Date()
  const feedback = message.trim() || APPROVED_MESSAGE
  const changes = { status: decision, updatedAt: now }
  // A newly approved listing counts as confirmed today, so it isn't shown as out of date
  if (isApproved) changes.lastConfirmedAt = now

  // status: 'pending' in the filter: if two admins decide at the same time, only the first one counts
  const result = await getListingsCollection().updateOne(
    { _id: listing._id, status: 'pending' },
    { $set: changes, $push: { adminFeedback: { status: decision, message: feedback, createdAt: now } } },
  )
  if (result.modifiedCount === 0) throw new AppError('Another admin already reviewed this listing.', 409)

  const title = isApproved ? `"${listing.title}" is now live` : `"${listing.title}" needs changes`
  // Opens the owner's feedback page for this listing (screen 27)
  await notifySafely(listing.owner, `listing_${decision}`, title, feedback, `/owner/listings/${listing._id}/feedback`)
  await logAction(admin._id, `listing_${decision}`, 'listing', listing._id, {
    title: listing.title,
    ...(!isApproved && { reason: feedback }),
  })
  return { status: decision, nextListingId: await findNextPendingId() }
}
