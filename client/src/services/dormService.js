import api from './api'
import { DORM_ENDPOINTS } from './endpoints'
import { POLICY_FOR_GENDER } from '../utils/constants'

const PAGE_SIZE = 50 // the most the server gives in one answer
const MAX_PAGES = 4 // so at most 200 dorms per search are scored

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

// Reads page 1, 2, 3... of one search until there are no more pages (or MAX_PAGES).
async function getAllPages(filters) {
  const dorms = []
  for (let page = 1; page <= MAX_PAGES; page++) {
    const result = await getDorms({ ...filters, page, limit: PAGE_SIZE })
    dorms.push(...result.dorms)
    if (page >= result.pages) break
  }
  return dorms
}

// The dorms at the student's university and in their preferred cities, each dorm only once.
// With neither of them, it searches all dorms.
export async function getDormsForStudent(profile) {
  // Only dorms of the student's gender are useful, so the server filters them out early
  const gender = POLICY_FOR_GENDER[profile.gender]
  const searches = (profile.preferences?.cities || []).map((city) => ({ city, gender }))
  if (profile.university) searches.push({ university: profile.university, gender })
  if (searches.length === 0) searches.push({ gender })

  const results = await Promise.all(searches.map((filters) => getAllPages(filters)))
  const dorms = results.flat()
  return dorms.filter((dorm, index) => dorms.findIndex((item) => item._id === dorm._id) === index)
}

// Resolves to the full dorm, with owner { fullName, isVerified }. The phone is only in an accepted request.
export async function getDorm(dormId) {
  const response = await api.get(DORM_ENDPOINTS.DETAILS(dormId))
  return response.data
}
