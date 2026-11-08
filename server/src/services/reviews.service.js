import { findInquiry } from '../models/inquiries.model.js'
import { findApprovedListingById, getListingsCollection } from '../models/listings.model.js'
import { findVisibleReviews, getReviewsCollection } from '../models/reviews.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { notifySafely } from './notification.service.js'

const DUPLICATE_KEY_CODE = 11000
const ALREADY_REVIEWED = 'You already reviewed this dorm.'
const CATEGORIES = ['cleanliness', 'value', 'location', 'owner']

function getAverage(numbers) {
  const rated = numbers.filter(Boolean)
  if (rated.length === 0) return null
  const total = rated.reduce((sum, number) => sum + number, 0)
  return Math.round((total / rated.length) * 10) / 10
}

// A category nobody rated is null, not 0, so skipped ratings don't pull the average down
function calculateSummary(reviews) {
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
function toClientReview(review, student) {
  return {
    _id: review._id,
    student: { _id: review.student, fullName: (student?.fullName || '').split(' ')[0] },
    overall: review.overall,
    ratings: review.ratings,
    comment: review.comment,
    ownerReply: review.ownerReply || null,
    createdAt: review.createdAt,
  }
}

export async function getReviews(dormId) {
  const listing = await findApprovedListingById(toObjectId(dormId))
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)

  const reviews = await findVisibleReviews(listing._id)
  const studentIds = reviews.map((review) => review.student)
  const students = await getUsersCollection().find({ _id: { $in: studentIds } }).project({ fullName: 1 }).toArray()

  return {
    reviews: reviews.map((review) => toClientReview(review, students.find((student) => student._id.equals(review.student)))),
    averages: calculateSummary(reviews),
  }
}

// Search shows the rating on every card. Reading all the reviews of 50 dorms on each search would be slow,
// so the listing keeps a ready copy, which only changes when a review is saved.
async function updateListingRating(listingId) {
  const { average, count } = await getRatingSummary(listingId)
  await getListingsCollection().updateOne({ _id: listingId }, { $set: { ratingAvg: average, reviewCount: count } })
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
