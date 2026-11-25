import { getListingsCollection } from '../models/listings.model.js'
import { getReviewsCollection } from '../models/reviews.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'
import { logAction } from './log.service.js'
import { notifySafely } from './notification.service.js'
import { updateListingRating } from './reviews.service.js'

const PER_PAGE = 10

// query: visibility ('visible' or 'hidden', empty = all), maxRating (e.g. 2 = "2 stars or less"), listingId, page.
// Newest first. listingOptions: every listing that has a review, for the listing filter.
export async function listAdminReviews(query) {
  const { page, limit, skip } = readPage(query, PER_PAGE)
  const filter = {}
  if (query.visibility) filter.status = query.visibility
  if (query.maxRating) filter.overall = { $lte: Number(query.maxRating) }
  if (query.listingId) filter.listing = toObjectId(query.listingId)

  const reviews = getReviewsCollection()
  const [found, total, reviewedListingIds] = await Promise.all([
    reviews.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    reviews.countDocuments(filter),
    reviews.distinct('listing'),
  ])

  // One query for the listings (page + filter options) and one for the students, not one per review
  const [listings, students] = await Promise.all([
    getListingsCollection().find({ _id: { $in: reviewedListingIds } }).project({ title: 1 }).sort({ title: 1 }).toArray(),
    getUsersCollection().find({ _id: { $in: found.map((review) => review.student) } }).project({ fullName: 1 }).toArray(),
  ])
  const titleById = new Map(listings.map((listing) => [String(listing._id), listing.title]))
  const nameById = new Map(students.map((student) => [String(student._id), student.fullName]))

  return {
    reviews: found.map((review) => ({
      _id: review._id,
      overall: review.overall,
      ratings: review.ratings || {},
      comment: review.comment || '',
      ownerReply: review.ownerReply || null,
      status: review.status,
      hiddenReason: review.hiddenReason || '',
      hiddenAt: review.hiddenAt || null,
      createdAt: review.createdAt,
      student: { _id: review.student, fullName: nameById.get(String(review.student)) || 'Deleted user' },
      listing: { _id: review.listing, title: titleById.get(String(review.listing)) || 'Deleted listing' },
    })),
    listingOptions: listings,
    ...pageInfo(total, page, limit),
  }
}

// isHidden true: nobody sees it any more (reason required, the student reads it). false: it is shown again.
// The listing's ready-made rating (ratingAvg, reviewCount) is recalculated, so a hidden review stops counting.
// Resolves to { _id, status }
export async function setReviewVisibility(admin, reviewId, { isHidden, reason = '' }) {
  const review = await getReviewsCollection().findOne({ _id: toObjectId(reviewId) })
  if (!review) throw new AppError('This review does not exist.', 404)
  const oldStatus = review.status
  const newStatus = isHidden ? 'hidden' : 'visible'
  if (oldStatus === newStatus) throw new AppError(isHidden ? 'This review is already hidden.' : 'This review is already visible.', 400)

  const now = new Date()
  const trimmed = reason.trim()
  const update = isHidden
    ? { $set: { status: 'hidden', hiddenReason: trimmed, hiddenAt: now, updatedAt: now } }
    : { $set: { status: 'visible', updatedAt: now }, $unset: { hiddenReason: '', hiddenAt: '' } }
  // The old status in the filter: if two admins click at the same time, only the first one counts
  const result = await getReviewsCollection().updateOne({ _id: review._id, status: oldStatus }, update)
  if (result.modifiedCount === 0) throw new AppError('Another admin already changed this review.', 409)

  await updateListingRating(review.listing)

  const listing = await getListingsCollection().findOne({ _id: review.listing }, { projection: { title: 1 } })
  const title = listing?.title || 'a dorm'
  await notifySafely(review.student, 'system',
    isHidden ? 'Your review was hidden' : 'Your review is visible again',
    isHidden ? `An admin hid your review of "${title}". Reason: ${trimmed}` : `An admin restored your review of "${title}". Students can see it again.`,
    `/dorms/${review.listing}`)
  await logAction(admin._id, isHidden ? 'review_hidden' : 'review_restored', 'review', review._id, {
    title,
    ...(trimmed && { reason: trimmed }),
  })
  return { _id: review._id, status: newStatus }
}
