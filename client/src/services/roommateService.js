import api from './api'
import { ROOMMATE_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockError, mockResponse } from './mockApi'
import { mockRoommateRequests, mockRoommates, mockStudent } from '../utils/mockData'

// Mock only: phone and email stay private (the real backend must also remove them)
function withoutContact(roommate) {
  const publicFields = { ...roommate }
  delete publicFields.phone
  delete publicFields.email
  return publicFields
}

// filters: { university, gender, maxBudget }. Resolves to students who are looking for a roommate (same gender only).
export async function getRoommates(filters = {}) {
  if (USE_MOCK) {
    const roommates = mockRoommates
      .filter((roommate) => roommate.roommateProfile.lookingForRoommate)
      .filter((roommate) => roommate.gender === mockStudent.gender)
      .filter((roommate) => !filters.university || roommate.university === filters.university)
      .filter((roommate) => !filters.maxBudget || roommate.roommateProfile.budget <= Number(filters.maxBudget))
    return mockResponse(roommates.map(withoutContact))
  }

  const response = await api.get(ROOMMATE_ENDPOINTS.LIST, { params: filters })
  return response.data
}

// Resolves to the public profile. Phone and email come only after a roommate request was accepted.
export async function getRoommate(userId) {
  if (USE_MOCK) {
    const roommate = mockRoommates.find((item) => item._id === userId)
    if (!roommate) return mockError(404, 'This student was not found.')

    const isAccepted = mockRoommateRequests.some((request) =>
      request.status === 'accepted' && (request.sender._id === userId || request.receiver._id === userId))
    return mockResponse(isAccepted ? roommate : withoutContact(roommate))
  }

  const response = await api.get(ROOMMATE_ENDPOINTS.DETAILS(userId))
  return response.data
}

export async function sendRoommateRequest(userId, message) {
  if (USE_MOCK) {
    const roommate = mockRoommates.find((item) => item._id === userId)
    if (!roommate) return mockError(404, 'This student was not found.')
    const alreadySent = mockRoommateRequests.some((request) => request.sender._id === userId || request.receiver._id === userId)
    if (alreadySent) return mockError(409, 'You already have a roommate request with this student.')

    const request = {
      _id: `roommate-request-${Date.now()}`,
      sender: { _id: mockStudent._id, fullName: mockStudent.fullName },
      receiver: { _id: roommate._id, fullName: roommate.fullName },
      message,
      status: 'pending',
      createdAt: new Date().toISOString(),
    }
    mockRoommateRequests.push(request)
    return mockResponse(request)
  }

  const response = await api.post(ROOMMATE_ENDPOINTS.SEND_REQUEST(userId), { message })
  return response.data
}

// Resolves to { sent: [...], received: [...] }
export async function getRoommateRequests() {
  if (USE_MOCK) {
    return mockResponse({
      sent: mockRoommateRequests.filter((request) => request.sender._id === mockStudent._id),
      received: mockRoommateRequests.filter((request) => request.receiver._id === mockStudent._id),
    })
  }

  const response = await api.get(ROOMMATE_ENDPOINTS.REQUESTS)
  return response.data
}

// status: 'accepted' or 'declined'. Only the student who received the request can answer it.
export async function respondToRoommateRequest(requestId, status) {
  if (USE_MOCK) {
    const request = mockRoommateRequests.find((item) => item._id === requestId)
    if (!request) return mockError(404, 'This roommate request does not exist.')
    if (request.receiver._id !== mockStudent._id) return mockError(403, 'Only the receiver can answer this request.')
    if (request.status !== 'pending') return mockError(400, 'This request was already answered.')

    request.status = status
    return mockResponse(request)
  }

  const response = await api.patch(ROOMMATE_ENDPOINTS.RESPOND(requestId), { status })
  return response.data
}
