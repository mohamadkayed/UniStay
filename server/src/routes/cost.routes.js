import { Router } from 'express'
import { body } from 'express-validator'
import * as costController from '../controllers/cost.controller.js'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'
import { TRANSPORT_MODE_KEYS } from '../services/cost.service.js'

const router = Router()

// A real number, not text like "5"
const optionalMoney = (name) => body(name).optional().isFloat({ min: 0, max: 100000 }).withMessage('Enter an amount of 0 or more').toFloat()

const costRules = [
  body('rent').isFloat({ min: 0, max: 100000 }).withMessage('Enter an amount of 0 or more').toFloat(),
  body('costs').optional().isArray({ max: 10 }).withMessage('Use at most 10 extra costs'),
  body('costs.*.name').isString().trim().isLength({ min: 1, max: 40 }).withMessage('Name each cost'),
  body('costs.*.amount').isFloat({ min: 0, max: 100000 }).withMessage('Enter an amount of 0 or more').toFloat(),
  body('transportMode').optional().isIn(TRANSPORT_MODE_KEYS).withMessage('Choose a transport mode'),
  optionalMoney('transportCost'),
]

const calculateRules = [
  ...costRules,
  optionalMoney('distanceKm'),
  optionalMoney('deposit'),
  body('leaseMonths').optional().isInt({ min: 1, max: 60 }).withMessage('Enter 1 to 60 months').toInt(),
]

const saveRules = [body('listingId').isString().isMongoId().withMessage('Invalid dorm'), ...costRules]

router.use(auth)

// The owner form also asks for the true monthly total, so owners may calculate too (nothing is saved)
router.post('/calculate', requireRole('student', 'owner'), calculateRules, validate, costController.calculate)
// Saving an estimate is a student tool
router.post('/estimates', requireRole('student'), saveRules, validate, costController.save)

export default router
