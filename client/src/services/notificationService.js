import api from './api'
import { NOTIFICATION_ENDPOINTS } from './endpoints'

// Resolves to { notifications, unreadCount }. With unreadOnly, only unread ones come back.
export async function getNotifications({ unreadOnly = false } = {}) {
  const response = await api.get(NOTIFICATION_ENDPOINTS.LIST, { params: unreadOnly ? { unread: true } : {} })
  return response.data
}

export async function markAsRead(notificationId) {
  const response = await api.patch(NOTIFICATION_ENDPOINTS.MARK_AS_READ(notificationId))
  return response.data
}

export async function markAllAsRead() {
  const response = await api.patch(NOTIFICATION_ENDPOINTS.MARK_ALL_AS_READ)
  return response.data
}
