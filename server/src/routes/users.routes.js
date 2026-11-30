import { Router } from 'express'
import * as usersController from '../controllers/users.controller.js'
import { auth } from '../middleware/auth.js'
import { changePasswordLimiter } from '../middleware/rateLimiters.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'
import { passwordRules, preferencesRules, profileRules, roommateProfileRules } from './users.rules.js'

const router = Router()
const studentOnly = requireRole('student')

// Every route needs a logged-in user
router.use(auth)

router.get('/me', usersController.getMyProfile)
router.put('/me', profileRules, validate, usersController.updateMyProfile)
router.put('/me/preferences', studentOnly, preferencesRules, validate, usersController.updateMyPreferences)
router.put('/me/roommate-profile', studentOnly, roommateProfileRules, validate, usersController.updateMyRoommateProfile)
router.put('/me/password', changePasswordLimiter, passwordRules, validate, usersController.changeMyPassword)

router.get('/me/reviews', studentOnly, usersController.getMyReviews)

router.get('/saved', studentOnly, usersController.getSavedDorms)
router.post('/saved/:dormId', studentOnly, usersController.toggleSavedDorm)

export default router
