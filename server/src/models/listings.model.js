import { getDb } from '../config/db.js'

export const APPROVED_STATUS = 'approved'

export function getListingsCollection() {
  return getDb().collection('listings')
}

// Students only ever see approved listings that the admin has not hidden.
// ($ne: true also matches listings that have no isHidden field at all)
export function findApprovedListingById(listingId) {
  return getListingsCollection().findOne({ _id: listingId, status: APPROVED_STATUS, isHidden: { $ne: true } })
}
