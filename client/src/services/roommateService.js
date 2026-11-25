import api from './api'
import { ROOMMATE_ENDPOINTS } from './endpoints'

// filters: { university, gender, maxBudget }. Resolves to students who are looking for a roommate (same gender only).
export async function getRoommates(filters = {}) {
  const response = await api.get(ROOMMATE_ENDPOINTS.LIST, { params: filters })
  return response.data
}

// Resolves to the public profile. Phone and email come only after a roommate request was accepted.
export async function getRoommate(userId) {
  const response = await api.get(ROOMMATE_ENDPOINTS.DETAILS(userId))
  return response.data
}

export async function sendRoommateRequest(userId, message) {
  const response = await api.post(ROOMMATE_ENDPOINTS.SEND_REQUEST(userId), { message })
  return response.data
}

// Resolves to { sent: [...], received: [...] }. In an accepted request, sender and receiver also have a phone.
export async function getRoommateRequests() {
  const response = await api.get(ROOMMATE_ENDPOINTS.REQUESTS)
  return response.data
}

// status: 'accepted' or 'declined'. Only the student who received the request can answer it.
export async function respondToRoommateRequest(requestId, status) {
  const response = await api.patch(ROOMMATE_ENDPOINTS.RESPOND(requestId), { status })
  return response.data
}

// Only the student who sent the request can cancel it, and only while it is pending.
export async function cancelRoommateRequest(requestId) {
  const response = await api.patch(ROOMMATE_ENDPOINTS.CANCEL(requestId))
  return response.data
}
