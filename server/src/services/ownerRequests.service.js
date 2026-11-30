import { getInquiriesCollection } from '../models/inquiries.model.js'
import { getListingsCollection } from '../models/listings.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { countByField, pageInfo, readPage } from '../utils/pagination.js'
import { notifySafely } from './notification.service.js'
import { findOwnListing } from './ownerListings.service.js'
import { toClientRequests } from './requestView.js'
import { insertMessage } from './requests.service.js'

const REQUEST_STATUSES = ['pending', 'accepted', 'rejected', 'cancelled']
const REQUESTS_PER_PAGE = 10

// One page of the owner's inbox, the most recently active first.
// Also: counts per status (for the tabs) and the listings that have requests (for the listing filter).
export async function getInbox(ownerId, query = {}) {
  const { page, limit, skip } = readPage(query, REQUESTS_PER_PAGE)
  const listingMatch = { owner: ownerId }
  // findOwnListing gives 404 for another owner's listing, so nobody can filter by it
  if (query.listingId) listingMatch.listing = (await findOwnListing(ownerId, query.listingId))._id
  const filter = { ...listingMatch }
  if (query.status) filter.status = query.status

  const inquiries = getInquiriesCollection()
  const [pageItems, total, counts, listingIds] = await Promise.all([
    inquiries.find(filter).sort({ lastMessageAt: -1, _id: 1 }).skip(skip).limit(limit).toArray(),
    inquiries.countDocuments(filter),
    countByField(inquiries, listingMatch, 'status', REQUEST_STATUSES),
    inquiries.distinct('listing', { owner: ownerId }),
  ])
  const listings = await getListingsCollection().find({ _id: { $in: listingIds } }).project({ title: 1 }).toArray()

  return { requests: await toClientRequests(pageItems, ownerId), counts, listings, ...pageInfo(total, page, limit) }
}

// status: 'accepted' or 'rejected'. The note is optional, e.g. "Come visit on Monday".
// Accepting shares the phones both ways: the next read of this request includes them (requestView.js).
export async function answerRequest(ownerId, requestId, { status, note }) {
  const inquiries = getInquiriesCollection()
  const inquiry = await inquiries.findOne({ _id: toObjectId(requestId), owner: ownerId })
  if (!inquiry) throw new AppError('This request does not exist.', 404)
  if (inquiry.status !== 'pending') throw new AppError(`Only pending requests can be answered. This one is ${inquiry.status}.`, 400)

  const now = new Date()
  const changes = { status, updatedAt: now }
  // The note becomes a normal message in the conversation, so the student reads it with the rest
  if (note) {
    await insertMessage(inquiry._id, ownerId, note, now)
    changes.lastMessageAt = now
  }
  await inquiries.updateOne({ _id: inquiry._id }, { $set: changes })

  const defaultMessage = status === 'accepted' ? 'You can now see the owner\'s phone number.' : 'You can look for other dorms.'
  const title = status === 'accepted' ? 'Your request was accepted' : 'Your request was rejected'
  await notifySafely(inquiry.student, 'inquiry_reply', title, note || defaultMessage, `/student/requests/${inquiry._id}`, inquiry.listing)

  const [request] = await toClientRequests([{ ...inquiry, ...changes }])
  return request
}
