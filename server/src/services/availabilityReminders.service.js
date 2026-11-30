import { getListingsCollection } from '../models/listings.model.js'
import { getNotificationsCollection } from '../models/notifications.model.js'
import { notConfirmedFor, STALE_DAYS } from '../utils/freshness.js'
import { notifySafely } from './notification.service.js'

const CONFIRM_PAGE = '/owner/availability'

// Groups listings by owner: [{ ownerId, titles: [...] }], so each owner gets ONE reminder naming all their listings
function groupByOwner(listings) {
  const byOwner = new Map()
  listings.forEach((listing) => {
    const key = listing.owner.toString()
    if (!byOwner.has(key)) byOwner.set(key, { ownerId: listing.owner, titles: [] })
    byOwner.get(key).titles.push(listing.title)
  })
  return [...byOwner.values()]
}

// Sends one reminder per owner. listings: [{ owner, title }].
// skipUnread: true skips an owner who still has an unread reminder (the daily script uses it, so it never sends twice).
// The admin's "Send reminder" button doesn't skip: the admin chose to remind them now.
// Resolves to the owners that were reminded: [{ ownerId, titles }]
export async function remindOwners(listings, { skipUnread = false } = {}) {
  const reminded = []
  for (const { ownerId, titles } of groupByOwner(listings)) {
    if (skipUnread) {
      const hasUnreadReminder = await getNotificationsCollection().findOne({ user: ownerId, type: 'availability_reminder', isRead: false })
      if (hasUnreadReminder) continue
    }
    const title = titles.length === 1 ? '1 listing needs a quick check' : `${titles.length} listings need a quick check`
    await notifySafely(ownerId, 'availability_reminder', title,
      `Students see "may not be free" on: ${titles.join(', ')}. Confirm they are still available.`, CONFIRM_PAGE)
    reminded.push({ ownerId, titles })
  }
  return reminded
}

// The daily script (scripts/sendAvailabilityReminders.js): every stale live listing.
// Resolves to { ownersNotified, listings } so the script can print what it did.
export async function sendAvailabilityReminders() {
  const staleListings = await getListingsCollection()
    .find({ status: 'approved', ...notConfirmedFor(STALE_DAYS) })
    .project({ owner: 1, title: 1 })
    .toArray()
  const reminded = await remindOwners(staleListings, { skipUnread: true })
  return { ownersNotified: reminded.length, listings: staleListings.length }
}
