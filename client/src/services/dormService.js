import api from './api'
import { DORM_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockError, mockResponse } from './mockApi'
import { mockDorms, mockUniversities } from '../utils/mockData'
import { getDistanceKm } from '../utils/distance'

const DEFAULT_LIMIT = 6
const MAX_DORMS_FOR_STUDENT = 100

// Does the same job as the backend search, on the mock array: filter → sort → cut one page
function searchMockDorms(filters) {
  const amenities = filters.amenities ? filters.amenities.split(',') : []
  const university = mockUniversities.find((item) => item._id === filters.university)

  let dorms = mockDorms
    .filter((dorm) => dorm.status === 'approved')
    .filter((dorm) => !filters.university || dorm.university === filters.university)
    .filter((dorm) => !filters.city || dorm.location.city === filters.city)
    .filter((dorm) => !filters.minRent || dorm.rent >= Number(filters.minRent))
    .filter((dorm) => !filters.maxRent || dorm.rent <= Number(filters.maxRent))
    .filter((dorm) => !filters.roomType || dorm.roomType === filters.roomType)
    .filter((dorm) => !filters.gender || dorm.genderPolicy === filters.gender)
    .filter((dorm) => amenities.every((amenity) => dorm.amenities.includes(amenity)))

  // With a university chosen, every dorm gets its distance to that campus
  if (university) {
    dorms = dorms.map((dorm) => ({ ...dorm, distanceKm: getDistanceKm(university, dorm.location) }))
  }

  // sort() changes the array it is called on, so sort a copy
  dorms = [...dorms].sort((first, second) => {
    if (filters.sort === 'price_asc') return first.rent - second.rent
    if (filters.sort === 'price_desc') return second.rent - first.rent
    if (filters.sort === 'distance' && university) return first.distanceKm - second.distanceKm
    return new Date(second.lastConfirmedAt) - new Date(first.lastConfirmedAt)
  })

  const page = Number(filters.page) || 1
  const limit = Number(filters.limit) || DEFAULT_LIMIT
  const start = (page - 1) * limit

  return {
    dorms: dorms.slice(start, start + limit),
    total: dorms.length,
    page,
    pages: Math.max(1, Math.ceil(dorms.length / limit)),
  }
}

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

  if (USE_MOCK) return mockResponse(searchMockDorms(params))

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

// Resolves to the full dorm, with owner { fullName, phone, isVerified }
export async function getDorm(dormId) {
  if (USE_MOCK) {
    const dorm = mockDorms.find((item) => item._id === dormId && item.status === 'approved')
    return dorm ? mockResponse(dorm) : mockError(404, 'This dorm does not exist or was removed.')
  }

  const response = await api.get(DORM_ENDPOINTS.DETAILS(dormId))
  return response.data
}
