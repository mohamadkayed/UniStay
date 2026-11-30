import { findInquiry, getInquiriesCollection } from '../models/inquiries.model.js'
import { findApprovedListingById } from '../models/listings.model.js'
import { getMessagesCollection } from '../models/messages.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { countByField, pageInfo, readPage } from '../utils/pagination.js'
import { notifySafely } from './notification.service.js'
import { toClientMessage, toClientRequests } from './requestView.js'

const NOT_FOUND = 'This request does not exist.'
const CLOSED_STATUSES = ['rejected', 'cancelled']
const DUPLICATE_KEY_CODE = 11000
const REQUESTS_PER_PAGE = 10
// Every dorm is boys only or girls only, so a student can only ask about the dorms of their gender
const POLICY_FOR_GENDER = { male: 'boys', female: 'girls' }

// Every message (including the first one the student writes) is saved in the messages collection
export function insertMessage(inquiryId, senderId, text, now) {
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

// The view helper works on a list, so we wrap one request in an array and take the first result
async function toClientRequest(inquiry, viewerId) {
  const [request] = await toClientRequests([inquiry], viewerId)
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

// Steps: find the dorm -> check the gender -> save (or reopen) the inquiry -> save the first message -> notify the owner
export async function createRequest(student, { dormId, message, moveInDate }) {
  const listing = await findApprovedListingById(toObjectId(dormId))
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)
  // The gender comes from the logged-in student in the database, so a changed request can't get around it
  if (listing.genderPolicy !== POLICY_FOR_GENDER[student.gender]) {
    throw new AppError(`This dorm is for ${listing.genderPolicy} only, so you can't send a request.`, 403)
  }

  const now = new Date()
  const inquiry = await saveInquiry(student, listing, new Date(`${moveInDate}T00:00:00.000Z`), now)
  await insertMessage(inquiry._id, student._id, message, now)
  // Only the first name: the owner sees the full name after accepting
  await notifySafely(listing.owner, 'new_inquiry', 'New request', `${student.fullName.split(' ')[0]} asked about ${listing.title}.`, `/owner/requests/${inquiry._id}`, listing._id)

  return toClientRequest(inquiry)
}

// One page of this student's requests, the most recently active first.
// Filters: status, listingId (e.g. "do I have an accepted request for this dorm?"). counts are for the status filter.
export async function getMyRequests(studentId, query = {}) {
  const { page, limit, skip } = readPage(query, REQUESTS_PER_PAGE)
  const filter = { student: studentId }
  if (query.status) filter.status = query.status
  if (query.listingId) filter.listing = toObjectId(query.listingId)

  const inquiries = getInquiriesCollection()
  const [pageItems, total, counts] = await Promise.all([
    inquiries.find(filter).sort({ updatedAt: -1, _id: 1 }).skip(skip).limit(limit).toArray(),
    inquiries.countDocuments(filter),
    countByField(inquiries, { student: studentId }, 'status', ['pending', 'accepted', 'rejected', 'cancelled']),
  ])
  return { requests: await toClientRequests(pageItems, studentId), counts, ...pageInfo(total, page, limit) }
}

export async function getRequest(user, requestId) {
  return toClientRequest(await findMyRequest(user, requestId), user._id)
}

// The mobile app calls this when a thread is opened: the other person's messages become read
export async function markRequestRead(user, requestId) {
  const inquiry = await findMyRequest(user, requestId)
  await getMessagesCollection().updateMany(
    { conversationType: 'inquiry', conversation: inquiry._id, sender: { $ne: user._id }, readAt: null },
    { $set: { readAt: new Date() } },
  )
}

export async function addMessage(user, requestId, text) {
  const inquiry = await findMyRequest(user, requestId)
  if (CLOSED_STATUSES.includes(inquiry.status)) throw new AppError(`This request is ${inquiry.status}, so you can't send more messages.`, 400)

  const now = new Date()
  const message = { sender: user._id, text, createdAt: now }
  await insertMessage(inquiry._id, user._id, text, now)
  await getInquiriesCollection().updateOne({ _id: inquiry._id }, { $set: { lastMessageAt: now, updatedAt: now } })

  // Tell the other person, with a link to this conversation in their own inbox
  const isFromStudent = inquiry.student.equals(user._id)
  const receiver = isFromStudent ? inquiry.owner : inquiry.student
  const link = isFromStudent ? `/owner/requests/${inquiry._id}` : `/student/requests/${inquiry._id}`
  await notifySafely(receiver, 'inquiry_reply', `New message from ${user.fullName}`, text, link, inquiry.listing)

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
