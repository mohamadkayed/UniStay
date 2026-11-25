import { getListingsCollection } from '../models/listings.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { HIDE_DAYS, isStale, notConfirmedFor, shouldHide, STALE_DAYS } from '../utils/freshness.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'
import { OWNER_SUSPENDED_REASON } from './adminUserStatus.service.js'
import { remindOwners } from './availabilityReminders.service.js'
import { logAction } from './log.service.js'
import { notifySafely } from './notification.service.js'

const PER_PAGE = 20
const DAY_MS = 24 * 60 * 60 * 1000

// Live listings that are stale, plus the ones an admin hid (so they can be shown again from here).
// Listings hidden because their owner is suspended are left out: reactivating the owner shows them again.
const STALE_OR_HIDDEN = {
  status: 'approved',
  hiddenReason: { $ne: OWNER_SUSPENDED_REASON },
  $or: [notConfirmedFor(STALE_DAYS), { isHidden: true }],
}

// Whole days since the owner last confirmed. null = never confirmed.
function daysSince(date) {
  return date ? Math.floor((Date.now() - date.getTime()) / DAY_MS) : null
}

// { rules: { staleDays, hideDays }, listings: [...], total, page, pages }. Oldest confirmation first: the most urgent on top.
// freshness: 'auto_hidden' (older than HIDE_DAYS: out of search until the owner confirms), 'warning' (older than STALE_DAYS) or 'fresh'
export async function listStaleListings(query) {
  const { page, limit, skip } = readPage(query, PER_PAGE)
  const listings = getListingsCollection()
  const [found, total] = await Promise.all([
    listings.find(STALE_OR_HIDDEN).sort({ lastConfirmedAt: 1, _id: 1 }).skip(skip).limit(limit)
      .project({ title: 1, owner: 1, location: 1, lastConfirmedAt: 1, isHidden: 1, hiddenReason: 1, hiddenAt: 1 }).toArray(),
    listings.countDocuments(STALE_OR_HIDDEN),
  ])
  const owners = await getUsersCollection().find({ _id: { $in: found.map((listing) => listing.owner) } }).project({ fullName: 1 }).toArray()
  const ownerNames = new Map(owners.map((owner) => [String(owner._id), owner.fullName]))

  return {
    rules: { staleDays: STALE_DAYS, hideDays: HIDE_DAYS },
    listings: found.map((listing) => {
      return {
        _id: listing._id,
        title: listing.title,
        city: listing.location?.city || '',
        owner: { _id: listing.owner, fullName: ownerNames.get(String(listing.owner)) || 'Deleted user' },
        lastConfirmedAt: listing.lastConfirmedAt || null,
        daysSinceConfirmed: daysSince(listing.lastConfirmedAt),
        freshness: shouldHide(listing) ? 'auto_hidden' : isStale(listing) ? 'warning' : 'fresh',
        isHidden: listing.isHidden === true,
        hiddenReason: listing.hiddenReason || '',
      }
    }),
    ...pageInfo(total, page, limit),
  }
}

// "Send reminder" for the chosen listings: ONE notification per owner, naming all their chosen listings.
// Only live, stale listings count (a fresh one has nothing to confirm). Resolves to { ownersNotified, listings }.
export async function remindListingOwners(admin, listingIds) {
  const listings = await getListingsCollection()
    .find({ _id: { $in: listingIds.map(toObjectId) }, status: 'approved', ...notConfirmedFor(STALE_DAYS) })
    .project({ owner: 1, title: 1 })
    .toArray()
  if (listings.length === 0) throw new AppError('None of these listings need a reminder: they are fresh, not live, or do not exist.', 400)

  const reminded = await remindOwners(listings)
  // One log entry per owner, like the notifications
  for (const { ownerId, titles } of reminded) {
    await logAction(admin._id, 'owner_reminded', 'user', ownerId, { titles, count: titles.length })
  }
  return { ownersNotified: reminded.length, listings: listings.length }
}

// isHidden true: out of search, whatever its freshness (reason required, the owner reads it). false: shown again.
// Resolves to { _id, isHidden }
export async function setListingVisibility(admin, listingId, { isHidden, reason = '' }) {
  const listing = await getListingsCollection().findOne({ _id: toObjectId(listingId) })
  if (!listing) throw new AppError('This listing does not exist.', 404)
  if (listing.status !== 'approved') throw new AppError(`Only live listings can be hidden or shown. This one is ${listing.status}.`, 400)
  if (listing.hiddenReason === OWNER_SUSPENDED_REASON) throw new AppError('This listing is hidden because its owner is suspended. Reactivate the owner to show it again.', 400)
  if ((listing.isHidden === true) === isHidden) throw new AppError(isHidden ? 'This listing is already hidden.' : 'This listing is already visible.', 400)

  const now = new Date()
  const trimmed = reason.trim()
  const update = isHidden
    ? { $set: { isHidden: true, hiddenReason: trimmed, hiddenAt: now, updatedAt: now } }
    : { $set: { updatedAt: now }, $unset: { isHidden: '', hiddenReason: '', hiddenAt: '' } }
  // The old isHidden in the filter: if two admins click at the same time, only the first one counts
  const result = await getListingsCollection().updateOne({ _id: listing._id, isHidden: listing.isHidden === true ? true : { $ne: true } }, update)
  if (result.modifiedCount === 0) throw new AppError('Another admin already changed this listing.', 409)

  await notifySafely(listing.owner, 'listing_changed',
    isHidden ? `"${listing.title}" was hidden from search` : `"${listing.title}" is visible again`,
    isHidden ? `An admin hid your listing. Reason: ${trimmed}` : 'An admin made your listing visible in the search again.',
    '/owner/listings')
  await logAction(admin._id, isHidden ? 'listing_hidden' : 'listing_unhidden', 'listing', listing._id, {
    title: listing.title,
    ...(trimmed && { reason: trimmed }),
  })
  return { _id: listing._id, isHidden }
}
