import * as listingStatusService from '../services/listingStatus.service.js'
import * as ownerListingsService from '../services/ownerListings.service.js'
import * as ownerPhotosService from '../services/ownerPhotos.service.js'
import { saveListingProof } from '../services/ownerProof.service.js'
import * as ownerRequestsService from '../services/ownerRequests.service.js'
import * as ownerReviewsService from '../services/ownerReviews.service.js'
import { getOwnerStats } from '../services/ownerStats.service.js'
import { getVerificationStatus, requestVerification } from '../services/ownerVerification.service.js'

// Every function here runs after auth + requireRole('owner'), so req.user is always an owner

export async function getStats(req, res) {
  res.json(await getOwnerStats(req.user._id))
}

export async function getListings(req, res) {
  res.json(await ownerListingsService.getMyListings(req.user._id, req.query))
}

export async function getListing(req, res) {
  res.json(await ownerListingsService.getMyListing(req.user._id, req.params.id))
}

export async function createListing(req, res) {
  res.status(201).json(await ownerListingsService.createListing(req.user._id, req.body))
}

export async function updateListing(req, res) {
  res.json(await ownerListingsService.updateListing(req.user._id, req.params.id, req.body))
}

export async function deleteListing(req, res) {
  await ownerListingsService.deleteListing(req.user._id, req.params.id)
  res.json({ message: 'The listing was deleted.' })
}

// req.files is filled by the multer middleware in the route
export async function uploadPhotos(req, res) {
  res.json(await ownerPhotosService.addPhotos(req.user._id, req.params.id, req.files))
}

export async function removePhoto(req, res) {
  res.json(await ownerPhotosService.removePhoto(req.user._id, req.params.id, req.params.filename))
}

export async function submitListing(req, res) {
  res.json(await listingStatusService.submitListing(req.user._id, req.params.id))
}

export async function confirmAvailability(req, res) {
  res.json(await listingStatusService.confirmAvailability(req.user._id, req.params.id, req.body))
}

export async function getRequests(req, res) {
  res.json(await ownerRequestsService.getInbox(req.user._id, req.query))
}

export async function answerRequest(req, res) {
  res.json(await ownerRequestsService.answerRequest(req.user._id, req.params.id, req.body))
}

export async function getReviews(req, res) {
  res.json(await ownerReviewsService.getOwnerReviews(req.user._id, req.query))
}

export async function createReply(req, res) {
  res.status(201).json(await ownerReviewsService.saveReply(req.user._id, req.params.id, req.body.text, false))
}

export async function updateReply(req, res) {
  res.json(await ownerReviewsService.saveReply(req.user._id, req.params.id, req.body.text, true))
}

// The "Get verified" card: the owner's verification status
export async function getVerification(req, res) {
  res.json(await getVerificationStatus(req.user))
}

// multer saved the file before this runs; req.file is undefined when nothing was sent
export async function sendVerification(req, res) {
  res.status(201).json(await requestVerification(req.user, req.file))
}

// The deed or lease of one listing. multer saved the file before this runs; req.file is undefined when nothing was sent
export async function uploadProof(req, res) {
  res.json(await saveListingProof(req.user._id, req.params.id, req.file))
}
