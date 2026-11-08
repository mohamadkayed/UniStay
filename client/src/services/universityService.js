import api from './api'
import { UNIVERSITY_ENDPOINTS } from './endpoints'

// Resolves to [{ _id, name, shortName, city, lat, lng }]
export async function getUniversities() {
  const response = await api.get(UNIVERSITY_ENDPOINTS.LIST)
  return response.data
}
