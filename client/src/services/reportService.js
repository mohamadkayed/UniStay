import api from './api'
import { REPORT_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockResponse } from './mockApi'

// targetType: 'dorm' or 'user'. reason: a value from REPORT_REASONS.
export async function createReport({ targetType, targetId, reason, details }) {
  if (USE_MOCK) return mockResponse({ _id: `report-${Date.now()}`, targetType, targetId, reason, details, status: 'open' })

  const response = await api.post(REPORT_ENDPOINTS.CREATE, { targetType, targetId, reason, details })
  return response.data
}
