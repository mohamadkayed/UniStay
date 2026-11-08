import * as notificationService from '../services/notification.service.js'

export async function getNotifications(req, res) {
  res.json(await notificationService.getNotifications(req.user._id, req.query.unread === 'true'))
}

export async function markAsRead(req, res) {
  res.json(await notificationService.markAsRead(req.user._id, req.params.id))
}

export async function markAllAsRead(req, res) {
  await notificationService.markAllAsRead(req.user._id)
  res.json({ message: 'All notifications marked as read.' })
}
