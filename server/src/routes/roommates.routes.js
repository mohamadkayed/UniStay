import { Router } from 'express'
import { body, query } from 'express-validator'
import * as roommatesController from '../controllers/roommates.controller.js'
import { auth } from '../middleware/auth.js'
import { roommateRequestLimiter } from '../middleware/rateLimiters.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'

const router = Router()

const searchRules = [
  query('university').optional({ values: 'falsy' }).isString().isMongoId().withMessage('Invalid university'),
  query('maxBudget').optional({ values: 'falsy' }).isString().isFloat({ min: 0 }).withMessage('Enter a budget of 0 or more'),
]

// The same limit as client/src/pages/roommates/SendRequestForm.jsx
const requestRules = [
  body('message').isString().withMessage('Write a short message').bail()
    .trim().isLength({ min: 1, max: 200 }).withMessage('Write between 1 and 200 characters'),
]

const answerRules = [
  body('status').isString().isIn(['accepted', 'declined']).withMessage('Choose accepted or declined'),
]

// Roommates are only for students
router.use(auth, requireRole('student'))

router.get('/', searchRules, validate, roommatesController.findRoommates)
// Before /:userId, otherwise "requests" would be read as an id
router.get('/requests', roommatesController.getRequests)
router.patch('/requests/:id', answerRules, validate, roommatesController.respondToRequest)
router.patch('/requests/:id/cancel', roommatesController.cancelRequest)
router.get('/:userId', roommatesController.getRoommate)
router.post('/:userId/request', roommateRequestLimiter, requestRules, validate, roommatesController.sendRequest)

export default router
