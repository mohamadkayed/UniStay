import { getDb } from '../config/db.js'

export function getVerificationRequestsCollection() {
  return getDb().collection('verificationRequests')
}

export function findLatestVerificationRequest(ownerId) {
  return getVerificationRequestsCollection().findOne({ owner: ownerId }, { sort: { createdAt: -1 } })
}
