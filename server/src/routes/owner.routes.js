import { Router } from 'express'
import * as ownerController from '../controllers/owner.controller.js'
import { auth } from '../middleware/auth.js'
import { uploadLimiter } from '../middleware/rateLimiters.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'
import { verificationDocumentUpload } from '../utils/documentUpload.js'
import { listingPhotosUpload } from '../utils/upload.js'
import { answerRules, availabilityRules, inboxQueryRules, listingRules, reviewsQueryRules, statusQueryRules } from './owner.rules.js'

const router = Router()

// Everything under /api/owner is for logged-in owners only.
// Each service also checks the listing belongs to this owner.
router.use(auth, requireRole('owner'))

router.get('/stats', ownerController.getStats)

router.get('/listings', statusQueryRules, validate, ownerController.getListings)
router.post('/listings', listingRules(true), validate, ownerController.createListing)
router.get('/listings/:id', ownerController.getListing)
router.put('/listings/:id', listingRules(false), validate, ownerController.updateListing)
router.delete('/listings/:id', ownerController.deleteListing)

// multer reads the multipart body (the photos), so it comes before the controller
router.post('/listings/:id/photos', uploadLimiter, listingPhotosUpload, ownerController.uploadPhotos)
router.delete('/listings/:id/photos/:filename', ownerController.removePhoto)
router.post('/listings/:id/proof', uploadLimiter, verificationDocumentUpload, ownerController.uploadProof)
router.post('/listings/:id/submit', ownerController.submitListing)
router.patch('/listings/:id/availability', availabilityRules, validate, ownerController.confirmAvailability)

router.get('/requests', inboxQueryRules, validate, ownerController.getRequests)
router.patch('/requests/:id', answerRules, validate, ownerController.answerRequest)

router.get('/reviews', reviewsQueryRules, validate, ownerController.getReviews)

// The owner sends one document (pdf, jpg or png) to get the "Verified owner" badge
router.get('/verification', ownerController.getVerification)
router.post('/verification', uploadLimiter, verificationDocumentUpload, ownerController.sendVerification)

export default router
