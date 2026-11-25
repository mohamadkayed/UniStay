// Freshness rules: how long a listing stays trusted after the owner last said "still available".
// Fixed numbers (no settings page). The admin sees them read-only.
export const STALE_DAYS = 30 // after this: "not confirmed recently" warning, and the owner gets a reminder
export const HIDE_DAYS = 60 // after this: hidden from search until the owner confirms again

const DAY_MS = 24 * 60 * 60 * 1000

// The date that is `days` days ago, e.g. daysAgo(30) → the same time 30 days ago
export function daysAgo(days) {
  return new Date(Date.now() - days * DAY_MS)
}

// A MongoDB filter for "not confirmed in the last `days` days". A listing with no date counts as not confirmed.
// Example: listings.find({ status: 'approved', ...notConfirmedFor(STALE_DAYS) })
export function notConfirmedFor(days) {
  return { $or: [{ lastConfirmedAt: { $lt: daysAgo(days) } }, { lastConfirmedAt: { $exists: false } }] }
}

// The same rules for one listing that is already loaded (no database query)
function isOlderThan(listing, days) {
  return !listing.lastConfirmedAt || listing.lastConfirmedAt < daysAgo(days)
}

export function isStale(listing) {
  return isOlderThan(listing, STALE_DAYS)
}

export function shouldHide(listing) {
  return isOlderThan(listing, HIDE_DAYS)
}
