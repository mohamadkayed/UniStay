import { getInquiriesCollection } from '../models/inquiries.model.js'
import { getListingsCollection } from '../models/listings.model.js'
import { getReviewsCollection } from '../models/reviews.model.js'
import { AppError } from '../utils/AppError.js'
import { HIDE_DAYS, notConfirmedFor, shouldHide, STALE_DAYS } from '../utils/freshness.js'
import { toObjectId } from '../utils/objectId.js'
import { countByField, pageInfo, readPage } from '../utils/pagination.js'
import { deleteDocument } from '../utils/documentUpload.js'
import { deletePhotoFiles } from '../utils/upload.js'
import { buildChanges } from './listingChanges.js'
import { notifyAdmins } from './notification.service.js'
import { loadKeyMaps, toDorm } from './listingView.js'

const EDITABLE_STATUSES = ['draft', 'pending', 'approved', 'rejected']
const DELETABLE_STATUSES = ['draft', 'rejected']
const LISTING_STATUSES = ['draft', 'pending', 'approved', 'rejected']
const LISTINGS_PER_PAGE = 10

// The owner's view: everything a student sees, plus the admin's feedback.
// The database keeps availability as 'available' or 'full'; the client works with isAvailable: true/false.
// adminFeedback is saved oldest first ($push adds to the end); the owner sees it newest first.
export function toOwnerListing(listing, keyMaps) {
  const adminFeedback = [...(listing.adminFeedback || [])].sort((first, second) => second.createdAt - first.createdAt)
  // proof: only the document's display name and date, never its stored file name (the file is private)
  const proof = listing.proofDocument ? { name: listing.proofDocument.name, uploadedAt: listing.proofDocument.uploadedAt } : null
  return { ...toDorm(listing, keyMaps), adminFeedback, proof, isAvailable: listing.availability === 'available' }
}

// "owner" in the filter: another owner's listing is simply not found (404), the same as a wrong id
export async function findOwnListing(ownerId, listingId) {
  const listing = await getListingsCollection().findOne({ _id: toObjectId(listingId), owner: ownerId })
  if (!listing) throw new AppError('This listing does not exist.', 404)
  return listing
}

// Sent back with the listing, so the owner knows why it is no longer live
export const BACK_TO_REVIEW_NOTICE = 'Your listing was live, so these changes go back to admin review. Students will see it again once it is approved.'

// An approved listing that changes goes back to pending, so the admin checks the changes before students see them
export function getEditChanges(listing) {
  if (!EDITABLE_STATUSES.includes(listing.status)) throw new AppError(`This listing is ${listing.status}, so it can't be changed.`, 400)
  return listing.status === 'approved' ? { status: 'pending', submittedAt: new Date() } : {}
}

// An edited live listing goes back to review, so the admins must know it is waiting
export function notifyEditedListing(listing) {
  return notifyAdmins('Edited listing waiting for review', `"${listing.title}" was changed by its owner and needs your review again.`, `/admin/moderation/${listing._id}`)
}

// The MongoDB update for an edit. If it sent a live listing back to review, the history gets a "resubmitted" entry too.
export function toEditUpdate(changes, statusChanges) {
  const update = { $set: { ...changes, ...statusChanges, updatedAt: new Date() } }
  if (statusChanges.status) {
    update.$push = { adminFeedback: { status: 'resubmitted', message: 'Edited while live, so it went back for review.', createdAt: new Date() } }
  }
  return update
}

// Adds the notice when this change sent an approved listing back to review
export function withNotice(ownerListing, statusChanges) {
  return statusChanges.status ? { ...ownerListing, notice: BACK_TO_REVIEW_NOTICE } : ownerListing
}

// For every listing at once: how many requests it got, and its average rating.
// One aggregate per collection for the whole list, instead of two queries per listing.
async function loadListingNumbers(listingIds) {
  const [requestCounts, ratings] = await Promise.all([
    getInquiriesCollection().aggregate([
      { $match: { listing: { $in: listingIds }, status: { $ne: 'cancelled' } } }, // a cancelled request isn't interest any more
      { $group: { _id: '$listing', count: { $sum: 1 } } },
    ]).toArray(),
    getReviewsCollection().aggregate([
      { $match: { listing: { $in: listingIds }, status: 'visible' } },
      { $group: { _id: '$listing', average: { $avg: '$overall' }, count: { $sum: 1 } } },
    ]).toArray(),
  ])
  // Each result has _id = the listing's id. A Map makes "find the numbers of this listing" one step.
  return {
    requests: new Map(requestCounts.map((item) => [item._id.toString(), item.count])),
    ratings: new Map(ratings.map((item) => [item._id.toString(), item])),
  }
}

// "Hidden" = live listings students can't see: hidden by an admin, or not confirmed for 60 days
const hiddenFilter = (ownerId) => ({ owner: ownerId, status: 'approved', $or: [{ isHidden: true }, ...notConfirmedFor(HIDE_DAYS).$or] })

// One page of my listings, newest first. Filters: status, and needsConfirmation=true
// (live listings not confirmed in 30 days). counts = how many in each status, for the tabs.
export async function getMyListings(ownerId, query = {}) {
  const { page, limit, skip } = readPage(query, LISTINGS_PER_PAGE)
  const filter = { owner: ownerId }
  if (query.status === 'hidden') Object.assign(filter, hiddenFilter(ownerId))
  else if (query.status === 'live') Object.assign(filter, { status: 'approved', $nor: [{ isHidden: true }, ...notConfirmedFor(HIDE_DAYS).$or] })
  else if (query.status) filter.status = query.status
  if (query.needsConfirmation === 'true') {
    filter.status = 'approved'
    Object.assign(filter, notConfirmedFor(STALE_DAYS))
  }

  const listingsCollection = getListingsCollection()
  const [listings, total, counts, hiddenCount, keyMaps] = await Promise.all([
    listingsCollection.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit).toArray(),
    listingsCollection.countDocuments(filter),
    countByField(listingsCollection, { owner: ownerId }, 'status', LISTING_STATUSES),
    listingsCollection.countDocuments(hiddenFilter(ownerId)),
    loadKeyMaps(),
  ])
  const numbers = await loadListingNumbers(listings.map((listing) => listing._id))

  const items = listings.map((listing) => {
    const id = listing._id.toString()
    const rating = numbers.ratings.get(id)
    return {
      ...toOwnerListing(listing, keyMaps),
      requestCount: numbers.requests.get(id) || 0,
      avgRating: rating ? Math.round(rating.average * 10) / 10 : null, // null: no reviews yet
      reviewCount: rating?.count || 0,
      isHiddenNow: listing.status === 'approved' && (listing.isHidden === true || shouldHide(listing)),
    }
  })
  // hidden and live are for the mobile tabs: approved = live + hidden
  return { listings: items, counts: { ...counts, hidden: hiddenCount, live: counts.approved - hiddenCount }, ...pageInfo(total, page, limit) }
}

export async function getMyListing(ownerId, listingId) {
  const [listing, keyMaps] = await Promise.all([findOwnListing(ownerId, listingId), loadKeyMaps()])
  return toOwnerListing(listing, keyMaps)
}

// A new listing is a draft: the owner can save half a form and finish it later
export async function createListing(ownerId, body) {
  const { changes, keyMaps } = await buildChanges(body)
  const now = new Date()
  const listing = { ...changes, owner: ownerId, status: 'draft', availability: 'available', photos: [], adminFeedback: [], viewsCount: 0, createdAt: now, updatedAt: now }
  const { insertedId } = await getListingsCollection().insertOne(listing)
  return toOwnerListing({ ...listing, _id: insertedId }, keyMaps)
}

export async function updateListing(ownerId, listingId, body) {
  const listing = await findOwnListing(ownerId, listingId)
  const statusChanges = getEditChanges(listing)
  const { changes, keyMaps } = await buildChanges(body, listing)

  const updated = await getListingsCollection().findOneAndUpdate(
    { _id: listing._id },
    toEditUpdate(changes, statusChanges),
    { returnDocument: 'after' },
  )
  if (statusChanges.status) await notifyEditedListing(updated)
  return withNotice(toOwnerListing(updated, keyMaps), statusChanges)
}

// Only listings students never saw: an approved one may have requests, reviews and saves pointing at it
export async function deleteListing(ownerId, listingId) {
  const listing = await findOwnListing(ownerId, listingId)
  if (!DELETABLE_STATUSES.includes(listing.status)) throw new AppError('Only draft or rejected listings can be deleted.', 400)

  await getListingsCollection().deleteOne({ _id: listing._id })
  await deletePhotoFiles((listing.photos || []).map((photo) => photo.url))
  if (listing.proofDocument) await deleteDocument(listing.proofDocument.url) // the private proof goes with its listing
}
