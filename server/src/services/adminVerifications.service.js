import { getListingsCollection } from '../models/listings.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { getVerificationRequestsCollection } from '../models/verificationRequests.model.js'
import { AppError } from '../utils/AppError.js'
import { documentPath, isDocumentFileName } from '../utils/documentUpload.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'
import { logAction } from './log.service.js'
import { notifySafely } from './notification.service.js'

const PER_PAGE = 20

// The waiting requests, oldest first (first come, first served), with what the admin needs to decide:
// { requests: [{ _id, owner: { _id, fullName, email, phone }, listingsCount, documentName, submittedAt }], total, page, pages }
export async function listPendingVerifications(query) {
  const { page, limit, skip } = readPage(query, PER_PAGE)
  const requests = getVerificationRequestsCollection()
  const filter = { status: 'pending' }
  const [found, total] = await Promise.all([
    requests.find(filter).sort({ createdAt: 1, _id: 1 }).skip(skip).limit(limit).toArray(),
    requests.countDocuments(filter),
  ])

  // One query for the owners and one count each for their listings (a page has 20 at most)
  const ownerIds = found.map((request) => request.owner)
  const owners = await getUsersCollection().find({ _id: { $in: ownerIds } }).project({ fullName: 1, email: 1, phone: 1 }).toArray()
  const ownerById = new Map(owners.map((owner) => [String(owner._id), owner]))
  const listingCounts = await Promise.all(ownerIds.map((ownerId) => getListingsCollection().countDocuments({ owner: ownerId })))

  return {
    requests: found.map((request, index) => ({
      _id: request._id,
      owner: ownerById.get(String(request.owner)) || { _id: request.owner, fullName: 'Deleted user', email: '', phone: '' },
      listingsCount: listingCounts[index],
      documentName: request.documents[0]?.name || 'Document',
      submittedAt: request.createdAt,
    })),
    ...pageInfo(total, page, limit),
  }
}

// The owner's latest request (the one the admin is looking at)
async function findLatestRequest(userId) {
  return getVerificationRequestsCollection().findOne({ owner: toObjectId(userId) }, { sort: { createdAt: -1 } })
}

// Where the latest document is on the disk, for res.sendFile. The name comes from our database, and it is
// checked again so a bad value can never point outside the folder.
export async function getDocumentFile(userId) {
  const request = await findLatestRequest(userId)
  const fileName = request?.documents[0]?.url
  if (!fileName || !isDocumentFileName(fileName)) throw new AppError('This owner has no document.', 404)
  return { filePath: documentPath(fileName), downloadName: request.documents[0].name || fileName }
}

// status: 'approved' (the owner gets the "Verified owner" badge) or 'rejected' (note required: the owner reads it)
export async function decideVerification(admin, userId, { status, note = '' }) {
  const request = await findLatestRequest(userId)
  if (!request || request.status !== 'pending') throw new AppError('This owner has no request waiting for review.', 404)
  const owner = await getUsersCollection().findOne({ _id: request.owner })
  if (!owner || owner.role !== 'owner') throw new AppError('This owner does not exist.', 404)

  const now = new Date()
  const isApproved = status === 'approved'
  // status: 'pending' in the filter: if two admins click at the same time, only the first one counts
  const result = await getVerificationRequestsCollection().updateOne(
    { _id: request._id, status: 'pending' },
    { $set: { status, adminNote: note.trim(), reviewedBy: admin._id, reviewedAt: now, updatedAt: now } },
  )
  if (result.modifiedCount === 0) throw new AppError('Another admin already reviewed this request.', 409)
  await getUsersCollection().updateOne({ _id: owner._id }, { $set: { 'ownerProfile.isVerified': isApproved, updatedAt: now } })

  await notifySafely(owner._id, 'system',
    isApproved ? 'You are now a verified owner' : 'Your verification was not accepted',
    isApproved ? 'Students now see the "Verified owner" badge on your listings.' : `Reason: ${note.trim()} You can upload a new document.`,
    '/owner/profile?tab=verification')
  await logAction(admin._id, isApproved ? 'owner_verified' : 'owner_rejected', 'user', owner._id, {
    name: owner.fullName,
    ...(note.trim() && { note: note.trim() }),
  })
  return { status, ownerId: owner._id }
}
