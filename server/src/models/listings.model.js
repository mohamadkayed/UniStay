import { getDb } from '../config/db.js'

export const APPROVED_STATUS = 'approved'

export function getListingsCollection() {
  return getDb().collection('listings')
}

// Students only ever see approved listings
export function findApprovedListingById(listingId) {
  return getListingsCollection().findOne({ _id: listingId, status: APPROVED_STATUS })
}
