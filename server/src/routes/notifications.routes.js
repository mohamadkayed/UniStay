import { Router } from 'express'
import { query } from 'express-validator'
import * as notificationsController from '../controllers/notifications.controller.js'
import { auth } from '../middleware/auth.js'
import { validate } from '../middleware/validate.js'
import { pageRules } from '../utils/pagination.js'

const router = Router()

// Every route needs a logged-in user, whatever their role
router.use(auth)

const listRules = [
  query('unread').optional({ values: 'falsy' }).isString().isIn(['true', 'false']).withMessage('Use true or false'),
  ...pageRules,
]

router.get('/', listRules, validate, notificationsController.getNotifications)
router.patch('/read-all', notificationsController.markAllAsRead)
router.patch('/:id/read', notificationsController.markAsRead)

export default router
