import { findInquiry, getInquiriesCollection } from '../models/inquiries.model.js'
import { findApprovedListingById } from '../models/listings.model.js'
import { getMessagesCollection } from '../models/messages.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { notifySafely } from './notification.service.js'
import { toClientMessage, toClientRequests } from './requestView.js'

const NOT_FOUND = 'This request does not exist.'
const CLOSED_STATUSES = ['rejected', 'cancelled']
const DUPLICATE_KEY_CODE = 11000

function insertMessage(inquiryId, senderId, text, now) {
  return getMessagesCollection().insertOne({
    conversationType: 'inquiry',
    conversation: inquiryId,
    sender: senderId,
    text,
    readAt: null,
    createdAt: now,
    updatedAt: now,
  })
}

async function toClientRequest(inquiry) {
  const [request] = await toClientRequests([inquiry])
  return request
}

// Anyone who isn't part of the request gets 404, the same answer as for an id that doesn't exist
async function findMyRequest(user, requestId) {
  const inquiry = await getInquiriesCollection().findOne({ _id: toObjectId(requestId) })
  const isParticipant = inquiry && (inquiry.student.equals(user._id) || inquiry.owner.equals(user._id))
  if (!isParticipant) throw new AppError(NOT_FOUND, 404)
  return inquiry
}

// Your unique index allows one inquiry per student and dorm. So asking again after a cancelled or
// rejected request reopens that same inquiry, which also keeps the old messages.
async function saveInquiry(student, listing, moveInDate, now) {
  const inquiries = getInquiriesCollection()
  const existing = await findInquiry(student._id, listing._id)

  if (existing && !CLOSED_STATUSES.includes(existing.status)) {
    throw new AppError('You already sent a request for this dorm.', 409)
  }
  if (existing) {
    const changes = { status: 'pending', moveInDate, lastMessageAt: now, updatedAt: now }
    await inquiries.updateOne({ _id: existing._id }, { $set: changes })
    return { ...existing, ...changes }
  }

  const inquiry = { listing: listing._id, student: student._id, owner: listing.owner, status: 'pending', moveInDate, lastMessageAt: now, createdAt: now, updatedAt: now }
  try {
    const { insertedId } = await inquiries.insertOne(inquiry)
    return { ...inquiry, _id: insertedId }
  } catch (error) {
    // Two clicks at the same moment: the unique index stops the second one
    if (error.code === DUPLICATE_KEY_CODE) throw new AppError('You already sent a request for this dorm.', 409)
    throw error
  }
}

export async function createRequest(student, { dormId, message, moveInDate }) {
  const listing = await findApprovedListingById(toObjectId(dormId))
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)

  const now = new Date()
  const inquiry = await saveInquiry(student, listing, new Date(`${moveInDate}T00:00:00.000Z`), now)
  await insertMessage(inquiry._id, student._id, message, now)
  await notifySafely(listing.owner, 'new_inquiry', 'New request', `${student.fullName} asked about ${listing.title}.`, '/owner')

  return toClientRequest(inquiry)
}

export async function getMyRequests(studentId) {
  const inquiries = await getInquiriesCollection().find({ student: studentId }).sort({ updatedAt: -1 }).toArray()
  return toClientRequests(inquiries)
}

export async function getRequest(user, requestId) {
  return toClientRequest(await findMyRequest(user, requestId))
}

export async function addMessage(user, requestId, text) {
  const inquiry = await findMyRequest(user, requestId)
  if (CLOSED_STATUSES.includes(inquiry.status)) throw new AppError(`This request is ${inquiry.status}, so you can't send more messages.`, 400)

  const now = new Date()
  const message = { sender: user._id, text, createdAt: now }
  await insertMessage(inquiry._id, user._id, text, now)
  await getInquiriesCollection().updateOne({ _id: inquiry._id }, { $set: { lastMessageAt: now, updatedAt: now } })

  // Tell the other person. Only the student has a thread screen so far: owner screens come later.
  const isFromStudent = inquiry.student.equals(user._id)
  const receiver = isFromStudent ? inquiry.owner : inquiry.student
  const link = isFromStudent ? '/owner' : `/student/requests/${inquiry._id}`
  await notifySafely(receiver, 'inquiry_reply', `New message from ${user.fullName}`, text, link)

  return toClientMessage(message, user)
}

export async function cancelRequest(user, requestId) {
  const inquiry = await findMyRequest(user, requestId)
  if (!inquiry.student.equals(user._id)) throw new AppError('Only the student can cancel a request.', 403)
  if (inquiry.status !== 'pending') throw new AppError('Only pending requests can be cancelled.', 400)

  const updatedAt = new Date()
  await getInquiriesCollection().updateOne({ _id: inquiry._id }, { $set: { status: 'cancelled', updatedAt } })
  return toClientRequest({ ...inquiry, status: 'cancelled', updatedAt })
}

// Only scripts/acceptRequest.js uses this for now. The owner screens will use it later.
export async function acceptRequest(requestId) {
  const inquiries = getInquiriesCollection()
  const inquiry = await inquiries.findOne({ _id: toObjectId(requestId) })
  if (!inquiry) throw new AppError(NOT_FOUND, 404)
  if (inquiry.status !== 'pending') throw new AppError(`Only pending requests can be accepted. This one is ${inquiry.status}.`, 400)

  await inquiries.updateOne({ _id: inquiry._id }, { $set: { status: 'accepted', updatedAt: new Date() } })
  await notifySafely(inquiry.student, 'inquiry_reply', 'Your request was accepted', 'You can now see the owner\'s phone number.', `/student/requests/${inquiry._id}`)
}
