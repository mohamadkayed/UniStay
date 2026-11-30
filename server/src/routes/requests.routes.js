import { Router } from 'express'
import { body, query } from 'express-validator'
import * as requestsController from '../controllers/requests.controller.js'
import { auth } from '../middleware/auth.js'
import { messageLimiter, requestLimiter } from '../middleware/rateLimiters.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'
import { pageRules } from '../utils/pagination.js'
import { isDateFromToday } from './users.rules.js'

const router = Router()
const MAX_MESSAGE_LENGTH = 2000

// The same rules as client/src/pages/dorms/RequestForm.jsx
const createRules = [
  body('dormId').isString().isMongoId().withMessage('Invalid dorm'),
  body('message').isString().withMessage('Write at least 10 characters').bail()
    .trim().isLength({ min: 10, max: MAX_MESSAGE_LENGTH }).withMessage('Write between 10 and 2000 characters'),
  body('moveInDate').custom(isDateFromToday).withMessage('The move-in date cannot be in the past'),
]

// .bail() stops at the first failed check, so only one message is shown for each field
const messageRules = [
  body('text').isString().withMessage('Write a message first').bail()
    .trim().isLength({ min: 1, max: MAX_MESSAGE_LENGTH }).withMessage('Write between 1 and 2000 characters'),
]

// Every route below needs a logged-in user
router.use(auth)

// Order in each line: role check -> validation rules -> validate (stops with 400) -> controller
router.post('/', requireRole('student'), requestLimiter, createRules, validate, requestsController.createRequest)
// Before /:id, otherwise "my" would be read as an id
// One page of my requests. ?status and ?listingId are optional filters.
const myRequestsRules = [
  query('status').optional({ values: 'falsy' }).isString().isIn(['pending', 'accepted', 'rejected', 'cancelled']).withMessage('Invalid status'),
  query('listingId').optional({ values: 'falsy' }).isString().isMongoId().withMessage('Invalid listing'),
  ...pageRules,
]
router.get('/my', requireRole('student'), myRequestsRules, validate, requestsController.getMyRequests)
router.get('/:id', requestsController.getRequest)
router.patch('/:id/read', requestsController.markRead)
router.post('/:id/messages', messageLimiter, messageRules, validate, requestsController.addMessage)
router.patch('/:id/cancel', requestsController.cancelRequest)

export default router
