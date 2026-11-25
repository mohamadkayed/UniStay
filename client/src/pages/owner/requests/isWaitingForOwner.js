// "New" = the last message was written by the student, so the owner hasn't answered it yet.
// Simple on purpose: no read receipts in the database, we only look at who spoke last.
export function isWaitingForOwner(request, ownerId) {
  const lastMessage = request.messages[request.messages.length - 1]
  const isOpen = request.status === 'pending' || request.status === 'accepted'
  return isOpen && Boolean(lastMessage) && lastMessage.sender._id !== ownerId
}
