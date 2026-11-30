import { Router } from 'express'
import * as adminController from '../controllers/admin.controller.js'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'
import { pageRules } from '../utils/pagination.js'
import { campusRules, listLogsRules, campusUpdateRules, idRule, universityRules, universityUpdateRules, listReviewsRules, visibilityRules, listReportsRules, listingReviewRules, reportDecisionRules, remindRules, listUsersRules, userIdRule, userStatusRules, verificationDecisionRules } from './admin.rules.js'

// Everything under /api/admin. router.use puts auth + requireRole('admin') in front of EVERY route below,
// so no admin route can be added by mistake without the check.
const router = Router()
router.use(auth, requireRole('admin'))

router.get('/stats', adminController.getStats)
// Read-only on purpose: there is no PUT, PATCH or DELETE for logs, so nobody can hide what they did
router.get('/logs', listLogsRules, validate, adminController.getActivityLog)

router.get('/users', listUsersRules, validate, adminController.getUsers)
router.get('/users/:id', idRule, validate, adminController.getUser)
router.patch('/users/:id/status', userStatusRules, validate, adminController.changeUserStatus)

router.get('/verifications', pageRules, validate, adminController.getVerifications)
router.get('/verifications/:userId/document', userIdRule, validate, adminController.getVerificationDocument)
router.patch('/verifications/:userId', verificationDecisionRules, validate, adminController.reviewVerification)

// /listings/pending and /listings/stale come before /listings/:id, otherwise "pending" or "stale" would be read as an id
router.get('/listings/pending', pageRules, validate, adminController.getPendingListings)
router.get('/listings/stale', pageRules, validate, adminController.getStaleListings)
router.post('/listings/remind', remindRules, validate, adminController.remindOwners)
router.get('/listings/:id', idRule, validate, adminController.getListing)
router.get('/listings/:id/proof', idRule, validate, adminController.getListingProof)
router.patch('/listings/:id/review', listingReviewRules, validate, adminController.reviewListing)
router.patch('/listings/:id/visibility', visibilityRules, validate, adminController.changeListingVisibility)

router.get('/reports', listReportsRules, validate, adminController.getReports)
router.get('/reports/:id', idRule, validate, adminController.getReport)
router.patch('/reports/:id', reportDecisionRules, validate, adminController.decideReport)

router.get('/reviews', listReviewsRules, validate, adminController.getReviews)
router.patch('/reviews/:id/visibility', visibilityRules, validate, adminController.changeReviewVisibility)

// Universities and their campuses. No DELETE: students and listings point to campuses, so they are deactivated instead.
router.get('/universities', adminController.getUniversities)
router.post('/universities', universityRules, validate, adminController.addUniversity)
router.put('/universities/:id', universityUpdateRules, validate, adminController.editUniversity)
router.post('/universities/:id/campuses', campusRules, validate, adminController.addCampus)
router.put('/campuses/:id', campusUpdateRules, validate, adminController.editCampus)

export default router
