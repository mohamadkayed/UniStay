import { findLatestVerificationRequest, getVerificationRequestsCollection } from '../models/verificationRequests.model.js'
import { findUserById } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { deleteDocument, hasRealFileType } from '../utils/documentUpload.js'
import { notifyAdmins } from './notification.service.js'

// What the owner's "Get verified" card shows: { status, note, documentName, submittedAt, reviewedAt }.
// status: 'unverified' (never asked), 'pending', 'approved' (= verified) or 'rejected'.
export async function getVerificationStatus(owner) {
  const user = await findUserById(owner._id)
  const latest = await findLatestVerificationRequest(owner._id)
  // The badge on the user decides "verified", even if no request exists (e.g. verified by the seed)
  if (user.ownerProfile?.isVerified) return { status: 'approved', note: latest?.adminNote || '', reviewedAt: latest?.reviewedAt || null }
  if (!latest) return { status: 'unverified' }
  return {
    status: latest.status,
    // Only a rejection's note is for the owner ("The name on the deed is not yours")
    note: latest.status === 'rejected' ? latest.adminNote : '',
    documentName: latest.documents[0]?.name || '',
    submittedAt: latest.createdAt,
    reviewedAt: latest.reviewedAt || null,
  }
}

// The owner sends one document (multer already saved it). A new request is allowed after a rejection,
// but not while one is waiting or once the owner is verified. A refused file is deleted from the disk.
export async function requestVerification(owner, file) {
  if (!file) throw new AppError('Choose a document to upload (PDF, JPG or PNG).', 400)

  try {
    if (!(await hasRealFileType(file.filename))) throw new AppError('This file is not a real PDF, JPG or PNG.', 400)
    const current = await getVerificationStatus(owner)
    if (current.status === 'approved') throw new AppError('Your account is already verified.', 400)
    if (current.status === 'pending') throw new AppError('Your document is already waiting for review.', 409)
  } catch (error) {
    await deleteDocument(file.filename)
    throw error
  }

  const now = new Date()
  await getVerificationRequestsCollection().insertOne({
    owner: owner._id,
    // name: the owner's own file name, only for display. url: our random name on the disk.
    documents: [{ name: file.originalname.slice(0, 100), url: file.filename }],
    status: 'pending',
    adminNote: '',
    reviewedBy: null,
    createdAt: now,
    updatedAt: now,
  })
  await notifyAdmins('Owner verification request', `${owner.fullName} sent a document to get verified.`, '/admin/verifications')
  return getVerificationStatus(owner)
}
