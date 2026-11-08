import { getDb } from '../config/db.js'

export function getNotificationsCollection() {
  return getDb().collection('notifications')
}

export function countUnreadNotifications(userId) {
  return getNotificationsCollection().countDocuments({ user: userId, isRead: false })
}
