import api from './api'
import { REQUEST_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockError, mockResponse } from './mockApi'
import { mockDorms, mockRequests, mockStudent } from '../utils/mockData'

const REQUEST_NOT_FOUND = 'This request does not exist.'

// Mock only: the real backend sends the dorm info together with the request
function withDormInfo(request) {
  return { ...request, dorm: mockDorms.find((dorm) => dorm._id === request.dormId) }
}

// Student sends a request / inquiry to the owner of a dorm
export async function sendRequest({ dormId, message, moveInDate }) {
  if (USE_MOCK) {
    const dorm = mockDorms.find((item) => item._id === dormId)
    if (!dorm) return mockError(404, 'This dorm does not exist or was removed.')
    // The ERD allows one inquiry per student and dorm
    if (mockRequests.some((item) => item.dormId === dormId)) return mockError(409, 'You already sent a request for this dorm.')

    const now = new Date().toISOString()
    const request = {
      _id: `request-${Date.now()}`,
      dormId,
      status: 'pending',
      moveInDate,
      createdAt: now,
      lastMessageAt: now,
      messages: [{ sender: { _id: mockStudent._id, fullName: mockStudent.fullName }, text: message, createdAt: now }],
    }
    mockRequests.push(request)
    return mockResponse(withDormInfo(request))
  }

  const response = await api.post(REQUEST_ENDPOINTS.SEND, { dormId, message, moveInDate })
  return response.data
}

// Resolves to the student's requests, newest message first, each with its dorm info and status
export async function getMyRequests() {
  if (USE_MOCK) {
    const requests = [...mockRequests].sort((first, second) => new Date(second.lastMessageAt) - new Date(first.lastMessageAt))
    return mockResponse(requests.map(withDormInfo))
  }

  const response = await api.get(REQUEST_ENDPOINTS.MY)
  return response.data
}

// Resolves to one request with messages [{ sender, text, createdAt }]
export async function getRequest(requestId) {
  if (USE_MOCK) {
    const request = mockRequests.find((item) => item._id === requestId)
    return request ? mockResponse(withDormInfo(request)) : mockError(404, REQUEST_NOT_FOUND)
  }

  const response = await api.get(REQUEST_ENDPOINTS.DETAILS(requestId))
  return response.data
}

// Resolves to the new message
export async function sendMessage(requestId, text) {
  if (USE_MOCK) {
    const request = mockRequests.find((item) => item._id === requestId)
    if (!request) return mockError(404, REQUEST_NOT_FOUND)

    const message = { sender: { _id: mockStudent._id, fullName: mockStudent.fullName }, text, createdAt: new Date().toISOString() }
    request.messages.push(message)
    request.lastMessageAt = message.createdAt
    return mockResponse(message)
  }

  const response = await api.post(REQUEST_ENDPOINTS.MESSAGES(requestId), { text })
  return response.data
}

// Only a pending request can be cancelled
export async function cancelRequest(requestId) {
  if (USE_MOCK) {
    const request = mockRequests.find((item) => item._id === requestId)
    if (!request) return mockError(404, REQUEST_NOT_FOUND)
    if (request.status !== 'pending') return mockError(400, 'Only pending requests can be cancelled.')

    request.status = 'cancelled'
    return mockResponse(withDormInfo(request))
  }

  const response = await api.patch(REQUEST_ENDPOINTS.CANCEL(requestId))
  return response.data
}
