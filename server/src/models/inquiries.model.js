import { getDb } from '../config/db.js'

export function getInquiriesCollection() {
  return getDb().collection('inquiries')
}

// A student has at most one inquiry per listing (unique index in Compass)
export function findInquiry(studentId, listingId) {
  return getInquiriesCollection().findOne({ student: studentId, listing: listingId })
}
