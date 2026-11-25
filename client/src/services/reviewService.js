import api from './api'
import { DORM_ENDPOINTS } from './endpoints'

// One page of the dorm's reviews, newest first.
// Resolves to { reviews, averages, total, page, pages }. averages cover ALL the dorm's reviews, not just this page.
export async function getReviews(dormId, page = 1) {
  const response = await api.get(DORM_ENDPOINTS.REVIEWS(dormId), { params: { page } })
  return response.data
}

// Only a student with an accepted request can review a dorm, and only once
export async function createReview(dormId, { rating, cleanliness, value, location, owner, comment }) {
  const response = await api.post(DORM_ENDPOINTS.REVIEWS(dormId), { rating, cleanliness, value, location, owner, comment })
  return response.data
}
