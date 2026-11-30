import { countUnreadNotifications, getNotificationsCollection } from '../models/notifications.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { pageInfo, readPage } from '../utils/pagination.js'
import { toObjectId } from '../utils/objectId.js'

const NOTIFICATIONS_PER_PAGE = 50 // same as before, so the website still gets its 50

// Other services call this when something happens, e.g. an owner replies to an inquiry.
// type must be one of the values in the Compass rules for notifications.
// listingId is optional: with it the mobile app can open the dorm from the notification.
export async function createNotification(userId, type, title, message, link, listingId = null) {
  const now = new Date()
  const notification = { user: userId, type, title, message, link, isRead: false, createdAt: now, updatedAt: now }
  if (listingId) notification.listing = listingId
  const { insertedId } = await getNotificationsCollection().insertOne(notification)
  return { ...notification, _id: insertedId }
}

// A failed notification must not fail what really happened, like a message that was already saved
export async function notifySafely(userId, type, title, message, link, listingId = null) {
  try {
    await createNotification(userId, type, title, message, link, listingId)
  } catch (error) {
    console.error(`Could not create the notification "${title}": ${error.message}`)
  }
}

// Tells every active admin, e.g. "a listing is waiting for review". One notification each.
export async function notifyAdmins(title, message, link) {
  const admins = await getUsersCollection().find({ role: 'admin', status: 'active' }).project({ _id: 1 }).toArray()
  await Promise.all(admins.map((admin) => notifySafely(admin._id, 'system', title, message, link)))
}

// unreadCount is always the full count, even when the list shows only unread ones or one page
export async function getNotifications(userId, onlyUnread, query = {}) {
  const { page, limit, skip } = readPage(query, NOTIFICATIONS_PER_PAGE)
  const filter = { user: userId }
  if (onlyUnread) filter.isRead = false

  const collection = getNotificationsCollection()
  const [notifications, total, unreadCount] = await Promise.all([
    collection.find(filter).sort({ createdAt: -1, _id: 1 }).skip(skip).limit(limit).toArray(),
    collection.countDocuments(filter),
    countUnreadNotifications(userId),
  ])
  return { notifications, unreadCount, ...pageInfo(total, page, limit) }
}

// "user" in the filter means nobody can change another user's notification: it simply isn't found
export async function markAsRead(userId, notificationId) {
  const notification = await getNotificationsCollection().findOneAndUpdate(
    { _id: toObjectId(notificationId), user: userId },
    { $set: { isRead: true, updatedAt: new Date() } },
    { returnDocument: 'after' },
  )
  if (!notification) throw new AppError('Notification not found.', 404)
  return notification
}

export async function markAllAsRead(userId) {
  await getNotificationsCollection().updateMany({ user: userId, isRead: false }, { $set: { isRead: true, updatedAt: new Date() } })
}
