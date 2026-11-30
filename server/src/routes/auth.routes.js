import { Router } from 'express'
import { body } from 'express-validator'
import * as authController from '../controllers/auth.controller.js'
import { auth } from '../middleware/auth.js'
import { forgotPasswordLimiter, loginLimiter, registerLimiter, resendVerificationLimiter } from '../middleware/rateLimiters.js'
import { validate } from '../middleware/validate.js'

const router = Router()

// These match client/src/utils/validators.js. isString comes first so an array or object can't pass as text.
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

const emailRule = () => body('email').isString().withMessage('Enter a valid email').bail()
  .trim().matches(EMAIL_PATTERN).withMessage('Enter a valid email')

const newPasswordRule = () => body('password').isString().withMessage('Password is required').bail()
  .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
  .matches(/[a-zA-Z]/).withMessage('Password must contain at least one letter')
  .matches(/\d/).withMessage('Password must contain at least one number')

const registerRules = [
  body('fullName').isString().withMessage('Enter your full name').bail()
    .trim().isLength({ min: 3 }).withMessage('Enter your full name'),
  emailRule(),
  body('phone').isString().withMessage('Enter an 8-digit Lebanese number').bail()
    .matches(/^\d{8}$/).withMessage('Enter an 8-digit Lebanese number'),
  newPasswordRule(),
  // Never 'admin': nobody can make themselves an admin by changing the request
  body('role').isString().isIn(['student', 'owner']).withMessage('Choose student or owner'),
  body('gender').isString().isIn(['male', 'female']).withMessage('Please choose your gender'),
  // Optional: the mobile app asks students for their campus at sign-up
  body('university').optional({ values: 'falsy' }).isMongoId().withMessage('Choose your university'),
]

const loginRules = [
  emailRule(),
  body('password').isString().notEmpty().withMessage('Password is required'),
]

router.post('/register', registerLimiter, registerRules, validate, authController.register)
router.get('/verify-email/:token', authController.verifyEmail)
router.post('/resend-verification', resendVerificationLimiter, emailRule(), validate, authController.resendVerification)
router.post('/login', loginLimiter, loginRules, validate, authController.login)
router.post('/forgot-password', forgotPasswordLimiter, emailRule(), validate, authController.forgotPassword)
router.post('/reset-password/:token', newPasswordRule(), validate, authController.resetPassword)
router.get('/me', auth, authController.me)

export default router
