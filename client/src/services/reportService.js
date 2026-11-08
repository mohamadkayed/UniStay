import api from './api'
import { REPORT_ENDPOINTS } from './endpoints'

// targetType: 'dorm' or 'user'. reason: a value from REPORT_REASONS.
export async function createReport({ targetType, targetId, reason, details }) {
  const response = await api.post(REPORT_ENDPOINTS.CREATE, { targetType, targetId, reason, details })
  return response.data
}
