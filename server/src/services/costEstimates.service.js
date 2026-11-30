import { getCostEstimatesCollection } from '../models/costEstimates.model.js'
import { findApprovedListingById } from '../models/listings.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { calculateCostSummary } from './cost.service.js'

// One saved estimate for each student and dorm: saving again replaces the old numbers
export async function saveEstimate(studentId, { listingId, rent, costs = [], transportMode, transportCost = 0 }) {
  const listing = await findApprovedListingById(toObjectId(listingId))
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)

  const monthlyTotal = calculateCostSummary({ rent, costs, transportCost }).monthly
  const now = new Date()
  await getCostEstimatesCollection().updateOne(
    { student: studentId, listing: listing._id },
    {
      $set: { rent, costs, transportMode, transportCost, monthlyTotal, updatedAt: now },
      $setOnInsert: { student: studentId, listing: listing._id, createdAt: now },
    },
    { upsert: true },
  )
  return { saved: true, monthlyTotal }
}
