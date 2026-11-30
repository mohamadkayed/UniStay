import { findInquiry } from '../models/inquiries.model.js'
import { findApprovedListingById, getListingsCollection } from '../models/listings.model.js'
import { findVisibleReviews, getReviewsCollection } from '../models/reviews.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'
import { notifySafely } from './notification.service.js'

const DUPLICATE_KEY_CODE = 11000
const REVIEWS_PER_PAGE = 5
const ALREADY_REVIEWED = 'You already reviewed this dorm.'
const CATEGORIES = ['cleanliness', 'value', 'location', 'owner']

function getAverage(numbers) {
  const rated = numbers.filter(Boolean)
  if (rated.length === 0) return null
  const total = rated.reduce((sum, number) => sum + number, 0)
  return Math.round((total / rated.length) * 10) / 10
}

// A category nobody rated is null, not 0, so skipped ratings don't pull the average down
export function calculateSummary(reviews) {
  const summary = { count: reviews.length, average: getAverage(reviews.map((review) => review.overall)) }
  CATEGORIES.forEach((category) => {
    summary[category] = getAverage(reviews.map((review) => review.ratings?.[category]))
  })
  return summary
}

export async function getRatingSummary(listingId) {
  return calculateSummary(await findVisibleReviews(listingId))
}

// Only the first name of the reviewer leaves the server
export function toClientReview(review, student) {
  return {
    _id: review._id,
    student: { _id: review.student, fullName: (student?.fullName || '').split(' ')[0] },
    overall: review.overall,
    ratings: review.ratings,
    comment: review.comment,
    stayedIn: review.stayedIn,
    ownerReply: review.ownerReply || null,
    createdAt: review.createdAt,
  }
}

// One page of a dorm's reviews, newest first. The averages cover all its visible reviews.
export async function getReviews(dormId, query = {}) {
  const listing = await findApprovedListingById(toObjectId(dormId))
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)

  const { page, limit, skip } = readPage(query, REVIEWS_PER_PAGE)
  const filter = { listing: listing._id, status: 'visible' }
  const reviews = getReviewsCollection()
  const [pageItems, scores] = await Promise.all([
    reviews.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit).toArray(),
    // Only the numbers of every review, for the averages
    reviews.find(filter).project({ overall: 1, ratings: 1 }).toArray(),
  ])
  const students = await getUsersCollection().find({ _id: { $in: pageItems.map((review) => review.student) } }).project({ fullName: 1 }).toArray()

  return {
    reviews: pageItems.map((review) => toClientReview(review, students.find((student) => student._id.equals(review.student)))),
    averages: calculateSummary(scores),
    ...pageInfo(scores.length, page, limit),
  }
}

// Search shows the rating on every card. Reading all the reviews of 50 dorms on each search would be slow,
// so the listing keeps a ready copy (ratingAvg, reviewCount). It counts VISIBLE reviews only, so it is called
// whenever that changes: a new review, or an admin hiding / restoring one (adminReviews.service.js).
export async function updateListingRating(listingId) {
  const { average, count } = await getRatingSummary(listingId)
  // No visible review left (e.g. the admin hid the only one): the Compass rules want ratingAvg to be a number,
  // so it is removed instead of set to null. The client shows "No reviews yet" either way.
  const update = average === null
    ? { $set: { reviewCount: 0 }, $unset: { ratingAvg: '' } }
    : { $set: { ratingAvg: average, reviewCount: count } }
  await getListingsCollection().updateOne({ _id: listingId }, update)
}

// All the reviews this student wrote (newest first), with the dorm name. Hidden ones are included
// so the student sees the status. Used by "My reviews" in the mobile app.
export async function getMyReviews(studentId) {
  const reviews = await getReviewsCollection().find({ student: studentId }).sort({ createdAt: -1 }).toArray()
  const listings = await getListingsCollection().find({ _id: { $in: reviews.map((review) => review.listing) } }).project({ title: 1, 'location.city': 1 }).toArray()

  return {
    reviews: reviews.map((review) => {
      const listing = listings.find((item) => item._id.equals(review.listing))
      return {
        _id: review._id,
        overall: review.overall,
        comment: review.comment,
        stayedIn: review.stayedIn,
        status: review.status,
        ownerReply: review.ownerReply || null,
        createdAt: review.createdAt,
        dorm: { _id: review.listing, title: listing?.title || 'Removed dorm', city: listing?.location?.city || '' },
      }
    }),
  }
}

export async function createReview(student, dormId, body) {
  const listing = await findApprovedListingById(toObjectId(dormId))
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)

  const inquiry = await findInquiry(student._id, listing._id)
  if (inquiry?.status !== 'accepted') throw new AppError('You can only review a dorm after the owner accepted your request.', 403)

  const reviews = getReviewsCollection()
  if (await reviews.findOne({ student: student._id, listing: listing._id })) throw new AppError(ALREADY_REVIEWED, 409)

  // Only the categories the student rated. They are optional: the client sends just the ones chosen.
  const ratings = {}
  CATEGORIES.forEach((category) => {
    if (body[category]) ratings[category] = body[category]
  })

  const now = new Date()
  const review = { listing: listing._id, student: student._id, inquiry: inquiry._id, ratings, overall: body.rating, comment: body.comment, status: 'visible', createdAt: now, updatedAt: now }
  if (body.stayedIn) review.stayedIn = body.stayedIn
  let insertedId
  try {
    ({ insertedId } = await reviews.insertOne(review))
  } catch (error) {
    // Two clicks at the same moment: the unique index on inquiry stops the second one
    if (error.code === DUPLICATE_KEY_CODE) throw new AppError(ALREADY_REVIEWED, 409)
    throw error
  }

  await updateListingRating(listing._id)
  await notifySafely(listing.owner, 'system', 'New review', `${listing.title} got a new ${body.rating}-star review.`, '/owner')

  return toClientReview({ ...review, _id: insertedId }, student)
}
