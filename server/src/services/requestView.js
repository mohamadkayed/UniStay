import { getListingsCollection } from '../models/listings.model.js'
import { getMessagesCollection } from '../models/messages.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { loadKeyMaps, toDorm } from './listingView.js'

// A date → the "YYYY-MM-DD" text a date input needs
const toDateText = (date) => (date ? date.toISOString().slice(0, 10) : '')

export function toClientMessage(message, sender) {
  return {
    sender: { _id: message.sender, fullName: sender?.fullName },
    text: message.text,
    createdAt: message.createdAt,
  }
}

// The database calls it an inquiry and keeps messages separately. The client expects one "request"
// with its dorm and messages. This loads everything at once, instead of one query per request.
export async function toClientRequests(inquiries) {
  const [listings, messages, keyMaps] = await Promise.all([
    getListingsCollection().find({ _id: { $in: inquiries.map((item) => item.listing) } }).toArray(),
    getMessagesCollection()
      .find({ conversationType: 'inquiry', conversation: { $in: inquiries.map((item) => item._id) } })
      .sort({ createdAt: 1 })
      .toArray(),
    loadKeyMaps(),
  ])

  const userIds = [...inquiries.map((item) => item.owner), ...messages.map((item) => item.sender)]
  const users = await getUsersCollection().find({ _id: { $in: userIds } }).project({ fullName: 1, phone: 1, ownerProfile: 1 }).toArray()
  const findUser = (id) => users.find((user) => user._id.equals(id))

  const requests = []
  inquiries.forEach((inquiry) => {
    const listing = listings.find((item) => item._id.equals(inquiry.listing))
    if (!listing) return

    const owner = findUser(inquiry.owner)
    const requestMessages = messages
      .filter((message) => message.conversation.equals(inquiry._id))
      .map((message) => toClientMessage(message, findUser(message.sender)))

    requests.push({
      _id: inquiry._id,
      dormId: listing._id,
      status: inquiry.status,
      moveInDate: toDateText(inquiry.moveInDate),
      createdAt: inquiry.createdAt,
      updatedAt: inquiry.updatedAt,
      lastMessageAt: inquiry.lastMessageAt,
      dorm: {
        ...toDorm(listing, keyMaps),
        // The server decides what leaves it: the phone is never sent before the request is accepted
        owner: { fullName: owner?.fullName, phone: inquiry.status === 'accepted' ? owner?.phone || owner?.ownerProfile?.phone : undefined },
      },
      messages: requestMessages,
      lastMessage: requestMessages[requestMessages.length - 1] || null,
    })
  })
  return requests
}
