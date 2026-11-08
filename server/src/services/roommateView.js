import { getUsersCollection } from '../models/users.model.js'
import { toRoommateProfile } from './users.service.js'

const getFirstName = (fullName) => (fullName || '').split(' ')[0]

// What any student may see about another. Never the email or phone.
// The client reads the name from fullName, so it holds only the first name here.
export function toPublicRoommate(user) {
  const profile = user.studentProfile || {}
  return {
    _id: user._id,
    fullName: getFirstName(user.fullName),
    gender: user.gender,
    university: profile.campus,
    major: profile.major,
    year: profile.year,
    roommateProfile: toRoommateProfile(profile),
  }
}

// In a request: the full name and phone are only shared once it's accepted
function toPerson(user, isAccepted) {
  if (!isAccepted) return { _id: user?._id, fullName: getFirstName(user?.fullName) }
  return { _id: user?._id, fullName: user?.fullName, phone: user?.phone }
}

export async function toClientRequests(requests) {
  const userIds = requests.flatMap((request) => [request.sender, request.receiver])
  const users = await getUsersCollection().find({ _id: { $in: userIds } }).project({ fullName: 1, phone: 1 }).toArray()
  const findUser = (id) => users.find((user) => user._id.equals(id))

  return requests.map((request) => {
    const isAccepted = request.status === 'accepted'
    return {
      _id: request._id,
      sender: toPerson(findUser(request.sender), isAccepted),
      receiver: toPerson(findUser(request.receiver), isAccepted),
      message: request.message,
      status: request.status,
      createdAt: request.createdAt,
    }
  })
}
