import { APPROVED_STATUS, findApprovedListingById, getListingsCollection } from '../models/listings.model.js'
import { getWishlistsCollection } from '../models/wishlists.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { loadKeyMaps, toDorm } from './listingView.js'

// Removes it if it's saved, otherwise saves it. A dorm that was hidden can still be unsaved.
export async function toggleSavedDorm(studentId, dormId) {
  const listingId = toObjectId(dormId)
  const wishlists = getWishlistsCollection()

  const { deletedCount } = await wishlists.deleteOne({ student: studentId, listing: listingId })
  if (deletedCount === 1) return { saved: false }

  const listing = await findApprovedListingById(listingId)
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)

  const now = new Date()
  await wishlists.insertOne({ student: studentId, listing: listingId, createdAt: now, updatedAt: now })
  return { saved: true }
}

// Oldest first: the Wishlist screen reverses this list for "Recently saved".
// A saved dorm that is no longer approved is left out, because students only see approved listings.
export async function getSavedDorms(studentId) {
  const items = await getWishlistsCollection().find({ student: studentId }).sort({ createdAt: 1, _id: 1 }).toArray()
  const listings = await getListingsCollection()
    .find({ _id: { $in: items.map((item) => item.listing) }, status: APPROVED_STATUS, isHidden: { $ne: true } })
    .toArray()

  const keyMaps = await loadKeyMaps()
  const dorms = []
  items.forEach((item) => {
    // $in doesn't keep our order, so each saved item finds its own listing
    const listing = listings.find((candidate) => candidate._id.equals(item.listing))
    if (listing) dorms.push(toDorm(listing, keyMaps))
  })
  return dorms
}
