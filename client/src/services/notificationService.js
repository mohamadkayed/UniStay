import api from './api'
import { NOTIFICATION_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockError, mockResponse } from './mockApi'
import { mockNotifications } from '../utils/mockData'

// Resolves to { notifications, unreadCount }. With unreadOnly, only unread ones come back.
export async function getNotifications({ unreadOnly = false } = {}) {
  if (USE_MOCK) {
    const notifications = mockNotifications.filter((item) => !unreadOnly || !item.isRead)
    const unreadCount = mockNotifications.filter((item) => !item.isRead).length
    return mockResponse({ notifications, unreadCount })
  }

  const response = await api.get(NOTIFICATION_ENDPOINTS.LIST, { params: unreadOnly ? { unread: true } : {} })
  return response.data
}

export async function markAsRead(notificationId) {
  if (USE_MOCK) {
    const notification = mockNotifications.find((item) => item._id === notificationId)
    if (!notification) return mockError(404, 'Notification not found.')
    notification.isRead = true
    return mockResponse(notification)
  }

  const response = await api.patch(NOTIFICATION_ENDPOINTS.MARK_AS_READ(notificationId))
  return response.data
}

export async function markAllAsRead() {
  if (USE_MOCK) {
    mockNotifications.forEach((item) => {
      item.isRead = true
    })
    return mockResponse({ message: 'All notifications marked as read.' })
  }

  const response = await api.patch(NOTIFICATION_ENDPOINTS.MARK_ALL_AS_READ)
  return response.data
}
