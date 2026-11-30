import { getInquiriesCollection } from '../models/inquiries.model.js'
import { getListingsCollection } from '../models/listings.model.js'
import { getReviewsCollection } from '../models/reviews.model.js'
import { getWishlistsCollection } from '../models/wishlists.model.js'
import { notConfirmedFor, shouldHide, STALE_DAYS } from '../utils/freshness.js'

const STATUSES = ['draft', 'pending', 'approved', 'rejected']

// How many listings in each status, e.g. [{ _id: 'approved', count: 8 }, { _id: 'draft', count: 1 }]
function countListingsByStatus(ownerId) {
  return getListingsCollection().aggregate([
    { $match: { owner: ownerId } }, // only this owner's listings
    { $group: { _id: '$status', count: { $sum: 1 } } }, // one group per status, counting its listings
  ]).toArray()
}

// The average of "overall" and the number of reviews, over all this owner's visible reviews
async function getRatingSummary(ownerId) {
  // Reviews point at a listing, not at the owner, so first find the ids of this owner's listings
  const listingIds = await getListingsCollection().distinct('_id', { owner: ownerId })
  const [summary] = await getReviewsCollection().aggregate([
    { $match: { listing: { $in: listingIds }, status: 'visible' } },
    { $group: { _id: null, average: { $avg: '$overall' }, count: { $sum: 1 } } }, // _id: null = one group for all
  ]).toArray()
  // No reviews: the aggregate returns nothing, so summary is undefined
  return { average: summary ? Math.round(summary.average * 10) / 10 : null, count: summary?.count || 0 }
}

// The extra numbers of the mobile dashboard: views, saves, inquiries, reviews without a reply,
// and the first listings that need an availability check
async function getMobileNumbers(ownerId) {
  const listings = getListingsCollection()
  const listingIds = await listings.distinct('_id', { owner: ownerId })
  const [views, saves, inquiries, unrepliedReviews, needsList] = await Promise.all([
    listings.aggregate([{ $match: { owner: ownerId } }, { $group: { _id: null, total: { $sum: '$viewsCount' } } }]).toArray(),
    getWishlistsCollection().countDocuments({ listing: { $in: listingIds } }),
    getInquiriesCollection().countDocuments({ owner: ownerId, status: { $ne: 'cancelled' } }),
    getReviewsCollection().countDocuments({ listing: { $in: listingIds }, status: 'visible', ownerReply: { $exists: false } }),
    listings.find({ owner: ownerId, status: 'approved', ...notConfirmedFor(STALE_DAYS) }).sort({ lastConfirmedAt: 1 }).limit(3).toArray(),
  ])
  return {
    totalViews: views[0]?.total || 0,
    totalSaves: saves,
    totalInquiries: inquiries,
    unrepliedReviews,
    needsConfirmationListings: needsList.map((listing) => ({
      _id: listing._id,
      title: listing.title,
      lastConfirmedAt: listing.lastConfirmedAt || null,
      isHidden: listing.isHidden === true || shouldHide(listing),
    })),
  }
}

// The numbers on the owner dashboard. The database does the counting, so no listing is loaded into memory.
export async function getOwnerStats(ownerId) {
  // Promise.all: the four queries run at the same time, so we wait only for the slowest
  const [statusCounts, newRequests, ratings, needsConfirmation, extra] = await Promise.all([
    countListingsByStatus(ownerId),
    getInquiriesCollection().countDocuments({ owner: ownerId, status: 'pending' }),
    getRatingSummary(ownerId),
    // Approved listings confirmed more than 30 days ago, or never
    getListingsCollection().countDocuments({
      owner: ownerId,
      status: 'approved',
      ...notConfirmedFor(STALE_DAYS),
    }),
    getMobileNumbers(ownerId),
  ])

  // Every status starts at 0, so the client always gets all four, even with no listings
  const listingsByStatus = Object.fromEntries(STATUSES.map((status) => [status, 0]))
  statusCounts.forEach(({ _id, count }) => {
    if (_id in listingsByStatus) listingsByStatus[_id] = count
  })

  return { listingsByStatus, newRequests, avgRating: ratings.average, reviewCount: ratings.count, needsConfirmation, ...extra }
}
