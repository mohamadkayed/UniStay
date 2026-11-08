import { getDb } from '../config/db.js'

export function getMessagesCollection() {
  return getDb().collection('messages')
}

// conversationType: 'inquiry' or 'roommateRequest'. Oldest first, like a chat.
export function findConversationMessages(conversationType, conversationId) {
  return getMessagesCollection().find({ conversationType, conversation: conversationId }).sort({ createdAt: 1 }).toArray()
}
