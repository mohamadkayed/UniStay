import api from './api'
import { DORM_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockError, mockResponse } from './mockApi'
import { mockRequests, mockReviews, mockStudent } from '../utils/mockData'

// Resolves to the dorm's reviews, newest first
export async function getReviews(dormId) {
  if (USE_MOCK) {
    const reviews = mockReviews
      .filter((review) => review.dormId === dormId)
      .sort((first, second) => new Date(second.createdAt) - new Date(first.createdAt))
    return mockResponse(reviews)
  }

  const response = await api.get(DORM_ENDPOINTS.REVIEWS(dormId))
  return response.data
}

// Only a student with an accepted request can review a dorm, and only once
export async function createReview(dormId, { rating, cleanliness, value, location, owner, comment }) {
  if (USE_MOCK) {
    const hasAcceptedRequest = mockRequests.some((request) => request.dormId === dormId && request.status === 'accepted')
    if (!hasAcceptedRequest) return mockError(403, 'You can only review a dorm after the owner accepted your request.')
    const alreadyReviewed = mockReviews.some((review) => review.dormId === dormId && review.student._id === mockStudent._id)
    if (alreadyReviewed) return mockError(409, 'You already reviewed this dorm.')

    const review = {
      _id: `review-${Date.now()}`,
      dormId,
      student: { _id: mockStudent._id, fullName: mockStudent.fullName },
      overall: rating,
      ratings: { cleanliness, value, location, owner },
      comment,
      ownerReply: null,
      status: 'approved',
      createdAt: new Date().toISOString(),
    }
    mockReviews.push(review)
    return mockResponse(review)
  }

  const response = await api.post(DORM_ENDPOINTS.REVIEWS(dormId), { rating, cleanliness, value, location, owner, comment })
  return response.data
}
