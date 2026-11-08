import api from './api'
import { DORM_ENDPOINTS } from './endpoints'

const MAX_DORMS_FOR_STUDENT = 100

// filters: { university, city, minRent, maxRent, roomType, gender, amenities: ['wifi', 'ac'], sort, page, limit }
// Resolves to { dorms, total, page, pages }
export async function getDorms(filters = {}) {
  // Send only the filters that have a value; amenities go as a comma list ("wifi,ac")
  const params = {}
  Object.entries(filters).forEach(([key, value]) => {
    const isEmpty = value === '' || value === null || value === undefined || (Array.isArray(value) && value.length === 0)
    if (isEmpty) return
    params[key] = Array.isArray(value) ? value.join(',') : value
  })

  const response = await api.get(DORM_ENDPOINTS.LIST, { params })
  return response.data
}

// The dorms at the student's university and in their preferred cities, each dorm only once.
// With neither of them, it searches all dorms.
export async function getDormsForStudent(profile) {
  const searches = (profile.preferences?.cities || []).map((city) => ({ city, limit: MAX_DORMS_FOR_STUDENT }))
  if (profile.university) searches.push({ university: profile.university, limit: MAX_DORMS_FOR_STUDENT })
  if (searches.length === 0) searches.push({ limit: MAX_DORMS_FOR_STUDENT })

  const results = await Promise.all(searches.map((filters) => getDorms(filters)))
  const dorms = results.flatMap((result) => result.dorms)
  return dorms.filter((dorm, index) => dorms.findIndex((item) => item._id === dorm._id) === index)
}

// Resolves to the full dorm, with owner { fullName, isVerified }. The phone is only in an accepted request.
export async function getDorm(dormId) {
  const response = await api.get(DORM_ENDPOINTS.DETAILS(dormId))
  return response.data
}
