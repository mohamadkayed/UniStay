import { Router } from 'express'
import { body } from 'express-validator'
import { createReport } from '../controllers/reports.controller.js'
import { auth } from '../middleware/auth.js'
import { reportLimiter } from '../middleware/rateLimiters.js'
import { validate } from '../middleware/validate.js'

const router = Router()

const OTHER_REASON = 'other'

// The same lists as REPORT_REASONS in client/src/utils/constants.js
const REASONS = {
  dorm: ['fake_listing', 'wrong_price', 'unavailable', 'unsafe', 'scam', OTHER_REASON],
  user: ['harassment', 'fake_profile', 'spam', OTHER_REASON],
}

const reportRules = [
  body('targetType').isString().isIn(Object.keys(REASONS)).withMessage('Choose dorm or user'),
  body('targetId').isString().isMongoId().withMessage('Invalid id'),
  // The reasons depend on what is being reported, so this rule reads targetType too
  body('reason').custom((value, { req }) => (REASONS[req.body.targetType] || []).includes(value)).withMessage('Choose a reason'),
  body('details').optional({ values: 'falsy' }).isString().withMessage('Write the details as text').bail()
    .isLength({ max: 500 }).withMessage('Keep the details under 500 characters'),
  body('details').custom((value, { req }) => {
    if (req.body.reason !== OTHER_REASON) return true
    return typeof value === 'string' && value.trim().length > 0
  }).withMessage('Tell us what is wrong'),
]

router.post('/', auth, reportLimiter, reportRules, validate, createReport)

export default router
