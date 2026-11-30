import { getListingsCollection } from '../models/listings.model.js'
import { getMessagesCollection } from '../models/messages.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { loadKeyMaps, toDorm } from './listingView.js'
import { getUniversityList } from './universities.service.js'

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
// viewerId is optional: with it every request also gets unreadCount (messages from the other person not read yet)
export async function toClientRequests(inquiries, viewerId = null) {
  const [listings, messages, keyMaps] = await Promise.all([
    getListingsCollection().find({ _id: { $in: inquiries.map((item) => item.listing) } }).toArray(),
    getMessagesCollection()
      .find({ conversationType: 'inquiry', conversation: { $in: inquiries.map((item) => item._id) } })
      .sort({ createdAt: 1 })
      .toArray(),
    loadKeyMaps(),
  ])
  // One list of "campus id → university name", for the student's university in the owner's inbox
  const universities = await getUniversityList()

  const userIds = [...inquiries.map((item) => item.owner), ...inquiries.map((item) => item.student), ...messages.map((item) => item.sender)]
  const users = await getUsersCollection().find({ _id: { $in: userIds } }).project({ fullName: 1, phone: 1, ownerProfile: 1, 'studentProfile.campus': 1 }).toArray()
  const findUser = (id) => users.find((user) => user._id.equals(id))

  const requests = []
  inquiries.forEach((inquiry) => {
    const listing = listings.find((item) => item._id.equals(inquiry.listing))
    if (!listing) return

    const owner = findUser(inquiry.owner)
    const student = findUser(inquiry.student)
    const isAccepted = inquiry.status === 'accepted'
    const requestMessages = messages
      .filter((message) => message.conversation.equals(inquiry._id))
      .map((message) => toClientMessage(message, findUser(message.sender)))

    const unreadCount = viewerId
      ? messages.filter((message) => message.conversation.equals(inquiry._id) && !message.readAt && !message.sender.equals(viewerId)).length
      : undefined

    requests.push({
      _id: inquiry._id,
      unreadCount,
      dormId: listing._id,
      status: inquiry.status,
      moveInDate: toDateText(inquiry.moveInDate),
      createdAt: inquiry.createdAt,
      updatedAt: inquiry.updatedAt,
      lastMessageAt: inquiry.lastMessageAt,
      // The owner's inbox needs to know who asked. Until the owner accepts, only the first name;
      // after that the full name and the phone. (The student gets the owner's phone at the same moment.)
      student: {
        _id: inquiry.student,
        fullName: isAccepted ? student?.fullName : (student?.fullName || '').split(' ')[0],
        phone: isAccepted ? student?.phone : undefined,
        university: universities.find((item) => item._id.equals(student?.studentProfile?.campus))?.name || '',
      },
      dorm: {
        ...toDorm(listing, keyMaps),
        // The server decides what leaves it: the phone is never sent before the request is accepted
        owner: { _id: inquiry.owner, fullName: owner?.fullName, isVerified: owner?.ownerProfile?.isVerified === true, phone: isAccepted ? owner?.phone || owner?.ownerProfile?.phone : undefined },
      },
      messages: requestMessages,
      lastMessage: requestMessages[requestMessages.length - 1] || null,
    })
  })
  return requests
}
