import { getListingsCollection } from '../models/listings.model.js'
import { getReviewsCollection } from '../models/reviews.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'
import { notifySafely } from './notification.service.js'
import { findOwnListing } from './ownerListings.service.js'
import { calculateSummary, toClientReview } from './reviews.service.js'

const REVIEWS_PER_PAGE = 10
const STARS = [5, 4, 3, 2, 1]

// One page of the reviews on my listings, newest first. listingId: one listing only.
// replied: 'true' (answered) or 'false' (waiting for a reply).
// The summary (average, stars, categories) and the tab counts cover ALL reviews of the chosen listing(s), not just this page.
export async function getOwnerReviews(ownerId, query = {}) {
  const { page, limit, skip } = readPage(query, REVIEWS_PER_PAGE)
  const allListings = await getListingsCollection().find({ owner: ownerId }).project({ title: 1 }).toArray()
  // findOwnListing gives 404 for another owner's listing
  const chosen = query.listingId ? [await findOwnListing(ownerId, query.listingId)] : allListings

  const reviews = getReviewsCollection()
  // Hidden by an admin = gone for everyone, the owner too, like on the public page
  const base = { listing: { $in: chosen.map((listing) => listing._id) }, status: 'visible' }
  const filter = { ...base }
  if (query.replied) filter.ownerReply = { $exists: query.replied === 'true' }

  // For the summary we only need the numbers of every review, not the whole documents
  const [pageItems, total, scores, reviewedIds] = await Promise.all([
    reviews.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit).toArray(),
    reviews.countDocuments(filter),
    reviews.find(base).project({ overall: 1, ratings: 1, ownerReply: 1 }).toArray(),
    reviews.distinct('listing', { listing: { $in: allListings.map((listing) => listing._id) }, status: 'visible' }),
  ])
  const students = await getUsersCollection().find({ _id: { $in: pageItems.map((review) => review.student) } }).project({ fullName: 1 }).toArray()

  const repliedCount = scores.filter((review) => review.ownerReply).length
  const stars = Object.fromEntries(STARS.map((value) => [value, scores.filter((review) => Math.round(review.overall) === value).length]))
  return {
    reviews: pageItems.map((review) => {
      const listing = allListings.find((item) => item._id.equals(review.listing))
      const student = students.find((item) => item._id.equals(review.student))
      return { ...toClientReview(review, student), listing: { _id: listing._id, title: listing.title } }
    }),
    counts: { all: scores.length, needsReply: scores.length - repliedCount, replied: repliedCount },
    summary: { ...calculateSummary(scores), stars },
    // Only the listings that have reviews, for the listing filter
    listings: allListings.filter((listing) => reviewedIds.some((id) => id.equals(listing._id))),
    ...pageInfo(total, page, limit),
  }
}

// isEdit false: the first reply (POST). isEdit true: change the reply (PUT). One reply per review.
export async function saveReply(ownerId, reviewId, text, isEdit) {
  const reviews = getReviewsCollection()
  const review = await reviews.findOne({ _id: toObjectId(reviewId) })
  // A review of another owner's listing answers 404, the same as a wrong id
  const listing = review && await getListingsCollection().findOne({ _id: review.listing, owner: ownerId })
  if (!listing) throw new AppError('This review does not exist.', 404)

  if (!isEdit && review.ownerReply) throw new AppError('You already replied to this review. Edit your reply instead.', 409)
  if (isEdit && !review.ownerReply) throw new AppError('There is no reply to edit yet.', 404)

  const now = new Date()
  const ownerReply = { text, createdAt: review.ownerReply?.createdAt || now, updatedAt: now }
  await reviews.updateOne({ _id: review._id }, { $set: { ownerReply, updatedAt: now } })
  if (!isEdit) await notifySafely(review.student, 'review_reply', 'The owner replied to your review', text, `/dorms/${listing._id}`, listing._id)

  const student = await getUsersCollection().findOne({ _id: review.student }, { projection: { fullName: 1 } })
  return { ...toClientReview({ ...review, ownerReply }, student), listing: { _id: listing._id, title: listing.title } }
}
