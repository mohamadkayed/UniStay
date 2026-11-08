import { getDb } from '../config/db.js'

export function getReviewsCollection() {
  return getDb().collection('reviews')
}

// Newest first. Hidden reviews stay in the database, but nobody sees them.
export function findVisibleReviews(listingId) {
  return getReviewsCollection().find({ listing: listingId, status: 'visible' }).sort({ createdAt: -1 }).toArray()
}
