import api from './api'
import { REQUEST_ENDPOINTS } from './endpoints'

// Student sends a request / inquiry to the owner of a dorm
export async function sendRequest({ dormId, message, moveInDate }) {
  const response = await api.post(REQUEST_ENDPOINTS.SEND, { dormId, message, moveInDate })
  return response.data
}

// Resolves to the student's requests, newest message first, each with its dorm info and status
// filters: { status, listingId, page, limit }, all optional.
// Resolves to { requests, counts, total, page, pages }: one page, plus how many requests are in each status.
export async function getMyRequests(filters = {}) {
  const response = await api.get(REQUEST_ENDPOINTS.MY, { params: filters })
  return response.data
}

// Resolves to one request with messages [{ sender, text, createdAt }]
export async function getRequest(requestId) {
  const response = await api.get(REQUEST_ENDPOINTS.DETAILS(requestId))
  return response.data
}

// Resolves to the new message
export async function sendMessage(requestId, text) {
  const response = await api.post(REQUEST_ENDPOINTS.MESSAGES(requestId), { text })
  return response.data
}

// Only a pending request can be cancelled
export async function cancelRequest(requestId) {
  const response = await api.patch(REQUEST_ENDPOINTS.CANCEL(requestId))
  return response.data
}
