import { getListingsCollection } from '../models/listings.model.js'
import { getReportsCollection } from '../models/reports.model.js'
import { getReviewsCollection } from '../models/reviews.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { getVerificationRequestsCollection } from '../models/verificationRequests.model.js'
import { HIDE_DAYS, notConfirmedFor, STALE_DAYS } from '../utils/freshness.js'

const OPEN_REPORT_STATUSES = ['open', 'in_review']

// The numbers on the admin dashboard, and the badges in the admin sidebar.
// Each number is one countDocuments: the database counts, so no document is loaded into the server's memory.
// Promise.all starts all 13 counts at the same time. They don't depend on each other, so there is no reason
// to wait for one before starting the next: the page waits only as long as the slowest count, not the total.
export async function getAdminStats() {
  const users = getUsersCollection()
  const listings = getListingsCollection()

  const [
    students, owners, suspendedUsers,
    draft, pending, approved, rejected,
    staleListings, hiddenListings, openReports, pendingVerifications, hiddenReviews,
  ] = await Promise.all([
    users.countDocuments({ role: 'student' }),
    users.countDocuments({ role: 'owner' }),
    users.countDocuments({ status: 'suspended' }),
    listings.countDocuments({ status: 'draft' }),
    listings.countDocuments({ status: 'pending' }),
    listings.countDocuments({ status: 'approved' }),
    listings.countDocuments({ status: 'rejected' }),
    // Stale = approved, not hidden by the admin, and not confirmed for STALE_DAYS (after HIDE_DAYS it is also out of search)
    listings.countDocuments({ status: 'approved', isHidden: { $ne: true }, ...notConfirmedFor(STALE_DAYS) }),
    listings.countDocuments({ isHidden: true }),
    getReportsCollection().countDocuments({ status: { $in: OPEN_REPORT_STATUSES } }),
    getVerificationRequestsCollection().countDocuments({ status: 'pending' }),
    getReviewsCollection().countDocuments({ status: 'hidden' }),
  ])

  return {
    students,
    owners,
    suspendedUsers,
    listingsByStatus: { draft, pending, approved, rejected },
    staleListings,
    hiddenListings,
    openReports,
    pendingVerifications,
    hiddenReviews,
    // Shown read-only, so the admin knows the rules
    freshness: { staleDays: STALE_DAYS, hideDays: HIDE_DAYS },
  }
}
