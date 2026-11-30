import * as notificationService from '../services/notification.service.js'

// Always uses req.user._id (from the token): a user can only see their own notifications
export async function getNotifications(req, res) {
  res.json(await notificationService.getNotifications(req.user._id, req.query.unread === 'true', req.query))
}

export async function markAsRead(req, res) {
  res.json(await notificationService.markAsRead(req.user._id, req.params.id))
}

export async function markAllAsRead(req, res) {
  await notificationService.markAllAsRead(req.user._id)
  res.json({ message: 'All notifications marked as read.' })
}
