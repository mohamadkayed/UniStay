import { Router } from 'express'
import { body } from 'express-validator'
import * as requestsController from '../controllers/requests.controller.js'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'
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

const messageRules = [
  body('text').isString().withMessage('Write a message first').bail()
    .trim().isLength({ min: 1, max: MAX_MESSAGE_LENGTH }).withMessage('Write between 1 and 2000 characters'),
]

router.use(auth)

router.post('/', requireRole('student'), createRules, validate, requestsController.createRequest)
// Before /:id, otherwise "my" would be read as an id
router.get('/my', requireRole('student'), requestsController.getMyRequests)
router.get('/:id', requestsController.getRequest)
router.post('/:id/messages', messageRules, validate, requestsController.addMessage)
router.patch('/:id/cancel', requestsController.cancelRequest)

export default router
