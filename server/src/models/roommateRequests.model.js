import { getDb } from '../config/db.js'

export function getRoommateRequestsCollection() {
  return getDb().collection('roommateRequests')
}

// The newest pending or accepted request between two students, whoever sent it.
// A declined one doesn't count, so the sender can try again.
export function findActiveRequestBetween(firstUserId, secondUserId) {
  return getRoommateRequestsCollection().findOne(
    {
      status: { $in: ['pending', 'accepted'] },
      $or: [
        { sender: firstUserId, receiver: secondUserId },
        { sender: secondUserId, receiver: firstUserId },
      ],
    },
    { sort: { createdAt: -1 } },
  )
}
