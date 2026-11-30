import { findActiveRequestBetween, getRoommateRequestsCollection } from '../models/roommateRequests.model.js'
import { findUserById, getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { notifySafely } from './notification.service.js'
import { toClientRequests, toPublicRoommate } from './roommateView.js'

const REQUESTS_LINK = '/student/requests?tab=roommate'
const NOT_FOUND = 'This student was not found.'

// Same gender only: roommates share a bedroom, and dorms in Lebanon are mostly boys-only or girls-only.
// The server decides this from the logged-in student, so a changed request can't get around it.
export async function findRoommates(me, { university, maxBudget }) {
  const filter = {
    _id: { $ne: me._id },
    role: 'student',
    status: 'active',
    gender: me.gender,
    'studentProfile.lookingForRoommate': true,
  }
  if (university) filter['studentProfile.campus'] = toObjectId(university)
  if (maxBudget) filter['studentProfile.roommateBudget'] = { $lte: Number(maxBudget) }

  const students = await getUsersCollection().find(filter).toArray()
  return students.map(toPublicRoommate)
}

// Can I see this student at all? Not myself, only active students of my gender.
function isVisibleStudent(me, user) {
  return user && !user._id.equals(me._id) && user.role === 'student' && user.status === 'active' && user.gender === me.gender
}

// none | sent (I sent it) | received (they sent it) | accepted
function getRequestStatus(request, myId) {
  if (!request) return 'none'
  if (request.status === 'accepted') return 'accepted'
  return request.sender.equals(myId) ? 'sent' : 'received'
}

export async function getRoommate(me, userId) {
  const user = await findUserById(toObjectId(userId))
  if (!isVisibleStudent(me, user)) throw new AppError(NOT_FOUND, 404)

  const request = await findActiveRequestBetween(me._id, user._id)
  // Someone who stopped looking is hidden, unless the two of you already have a request
  if (!user.studentProfile?.lookingForRoommate && !request) throw new AppError(NOT_FOUND, 404)

  const requestStatus = getRequestStatus(request, me._id)
  // Privacy: the phone and email are shown only after the request is accepted
  const contact = requestStatus === 'accepted' ? { fullName: user.fullName, phone: user.phone, email: user.email } : {}
  return { ...toPublicRoommate(user), ...contact, requestStatus }
}

export async function sendRequest(me, userId, message) {
  const receiverId = toObjectId(userId)
  if (receiverId.equals(me._id)) throw new AppError('You cannot send a request to yourself.', 400)

  const receiver = await findUserById(receiverId)
  if (!isVisibleStudent(me, receiver) || !receiver.studentProfile?.lookingForRoommate) throw new AppError(NOT_FOUND, 404)

  const existing = await findActiveRequestBetween(me._id, receiverId)
  if (existing) throw new AppError('You already have a roommate request with this student.', 409)

  const now = new Date()
  const request = { sender: me._id, receiver: receiverId, message, status: 'pending', createdAt: now, updatedAt: now }
  const { insertedId } = await getRoommateRequestsCollection().insertOne(request)
  await notifySafely(receiverId, 'roommate_request', 'New roommate request', `${me.fullName.split(' ')[0]} wants to be your roommate.`, REQUESTS_LINK)

  const [clientRequest] = await toClientRequests([{ ...request, _id: insertedId }])
  return clientRequest
}

// Resolves to { sent, received }, newest first
export async function getRequests(myId) {
  const requests = await getRoommateRequestsCollection()
    .find({ $or: [{ sender: myId }, { receiver: myId }] })
    .sort({ createdAt: -1 })
    .toArray()
  const clientRequests = await toClientRequests(requests)

  return {
    sent: clientRequests.filter((request) => request.sender._id.equals(myId)),
    received: clientRequests.filter((request) => request.receiver._id.equals(myId)),
  }
}

export async function respondToRequest(me, requestId, status) {
  const requests = getRoommateRequestsCollection()
  const request = await requests.findOne({ _id: toObjectId(requestId) })
  // 404 for a stranger (same as "not found"), 403 for the sender who tries to answer their own request
  if (!request || !(request.sender.equals(me._id) || request.receiver.equals(me._id))) throw new AppError('This roommate request does not exist.', 404)
  if (!request.receiver.equals(me._id)) throw new AppError('Only the student who received this request can answer it.', 403)
  if (request.status !== 'pending') throw new AppError('This request was already answered.', 400)

  const updatedAt = new Date()
  await requests.updateOne({ _id: request._id }, { $set: { status, updatedAt } })
  const firstName = me.fullName.split(' ')[0]
  const isAccepted = status === 'accepted'
  await notifySafely(request.sender, 'roommate_request',
    isAccepted ? 'Your roommate request was accepted' : 'Your roommate request was declined',
    isAccepted ? `${firstName} accepted your request.` : `${firstName} declined your request.`, REQUESTS_LINK)

  const [clientRequest] = await toClientRequests([{ ...request, status, updatedAt }])
  return clientRequest
}

// Only the sender can take a request back, and only while nobody has answered it.
// A cancelled request is not "active" any more, so the sender can send a new one later.
export async function cancelRequest(me, requestId) {
  const requests = getRoommateRequestsCollection()
  const request = await requests.findOne({ _id: toObjectId(requestId) })
  // 404 for a stranger (same as "not found"), 403 for the receiver who tries to cancel
  if (!request || !(request.sender.equals(me._id) || request.receiver.equals(me._id))) throw new AppError('This roommate request does not exist.', 404)
  if (!request.sender.equals(me._id)) throw new AppError('Only the student who sent this request can cancel it.', 403)
  if (request.status !== 'pending') throw new AppError('Only pending requests can be cancelled.', 400)

  const updatedAt = new Date()
  await requests.updateOne({ _id: request._id }, { $set: { status: 'cancelled', updatedAt } })

  const [clientRequest] = await toClientRequests([{ ...request, status: 'cancelled', updatedAt }])
  return clientRequest
}
