import api from './api'
import { DORM_ENDPOINTS } from './endpoints'

// Resolves to the dorm's reviews, newest first
export async function getReviews(dormId) {
  // The answer is { reviews, averages }. The Reviews section works out its averages from the list.
  const response = await api.get(DORM_ENDPOINTS.REVIEWS(dormId))
  return response.data.reviews
}

// Only a student with an accepted request can review a dorm, and only once
export async function createReview(dormId, { rating, cleanliness, value, location, owner, comment }) {
  const response = await api.post(DORM_ENDPOINTS.REVIEWS(dormId), { rating, cleanliness, value, location, owner, comment })
  return response.data
}
