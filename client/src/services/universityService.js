import api from './api'
import { UNIVERSITY_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockResponse } from './mockApi'
import { mockUniversities } from '../utils/mockData'

// Resolves to [{ _id, name, shortName, city, lat, lng }]
export async function getUniversities() {
  if (USE_MOCK) return mockResponse(mockUniversities)

  const response = await api.get(UNIVERSITY_ENDPOINTS.LIST)
  return response.data
}
