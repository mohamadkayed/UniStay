import { getDb } from '../config/db.js'

export function getWishlistsCollection() {
  return getDb().collection('wishlists')
}

export function findWishlistItem(studentId, listingId) {
  return getWishlistsCollection().findOne({ student: studentId, listing: listingId })
}
