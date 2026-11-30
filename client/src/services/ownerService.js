import api from './api'
import { OWNER_ENDPOINTS, REQUEST_ENDPOINTS } from './endpoints'

// Resolves to { listingsByStatus, newRequests, avgRating, reviewCount, needsConfirmation }
export async function getOwnerStats() {
  const response = await api.get(OWNER_ENDPOINTS.STATS)
  return response.data
}

// filters: { status, needsConfirmation, page, limit }, all optional.
// Resolves to { listings, counts, total, page, pages }: one page, plus how many listings are in each status.
export async function getMyListings(filters = {}) {
  const response = await api.get(OWNER_ENDPOINTS.LISTINGS, { params: filters })
  return response.data
}

// Any status, with adminFeedback [{ status, message, createdAt }]
export async function getMyListing(listingId) {
  const response = await api.get(OWNER_ENDPOINTS.LISTING(listingId))
  return response.data
}

// A new listing starts as a draft. Only the title is required here.
export async function createListing(listing) {
  const response = await api.post(OWNER_ENDPOINTS.LISTINGS, listing)
  return response.data
}

// Changing an approved listing sends it back to "pending review"
export async function updateListing(listingId, listing) {
  const response = await api.put(OWNER_ENDPOINTS.LISTING(listingId), listing)
  return response.data
}

// Only drafts and rejected listings can be deleted
export async function deleteListing(listingId) {
  const response = await api.delete(OWNER_ENDPOINTS.LISTING(listingId))
  return response.data
}

// files: the File objects from an <input type="file" multiple>.
// FormData sends them as "multipart", the format for files. axios sets the right header itself.
export async function uploadListingPhotos(listingId, files) {
  const formData = new FormData()
  files.forEach((file) => formData.append('photos', file))
  const response = await api.post(OWNER_ENDPOINTS.PHOTOS(listingId), formData)
  return response.data
}

// The deed or lease of this listing (PDF, JPG or PNG). Sending another one replaces it. Only the admin can open it.
// Resolves to the listing, with proof: { name, uploadedAt }.
export async function uploadListingProof(listingId, file) {
  const formData = new FormData()
  formData.append('document', file)
  const response = await api.post(OWNER_ENDPOINTS.LISTING_PROOF(listingId), formData)
  return response.data
}

// fileName: the last part of the photo's url
export async function removeListingPhoto(listingId, fileName) {
  const response = await api.delete(OWNER_ENDPOINTS.PHOTO(listingId, fileName))
  return response.data
}

// draft or rejected → pending. A 400 lists the missing fields in error.response.data.errors.
export async function submitListing(listingId) {
  const response = await api.post(OWNER_ENDPOINTS.SUBMIT(listingId))
  return response.data
}

// Also moves "last confirmed" to today
export async function confirmAvailability(listingId, isAvailable, availableRooms) {
  const response = await api.patch(OWNER_ENDPOINTS.AVAILABILITY(listingId), { isAvailable, availableRooms })
  return response.data
}

// filters: { status, listingId, page, limit }, all optional.
// Resolves to { requests, counts, listings, total, page, pages }. listings = my listings that have requests (for the filter).
export async function getOwnerRequests(filters = {}) {
  const response = await api.get(OWNER_ENDPOINTS.REQUESTS, { params: filters })
  return response.data
}

// status: 'accepted' or 'rejected'. note is optional.
export async function answerRequest(requestId, status, note) {
  const response = await api.patch(OWNER_ENDPOINTS.REQUEST(requestId), { status, note })
  return response.data
}

// The same endpoint the student uses: the server checks the owner is part of this request
export async function sendOwnerMessage(requestId, text) {
  const response = await api.post(REQUEST_ENDPOINTS.MESSAGES(requestId), { text })
  return response.data
}

// filters: { listingId, replied: 'true' or 'false', page, limit }, all optional.
// Resolves to { reviews, counts, summary, listings, total, page, pages }. summary covers ALL reviews, not just this page.
export async function getOwnerReviews(filters = {}) {
  const response = await api.get(OWNER_ENDPOINTS.REVIEWS, { params: filters })
  return response.data
}

// One reply per review: the first time it's created (POST), after that it's edited (PUT)
export async function replyToReview(reviewId, text, isEdit) {
  const method = isEdit ? 'put' : 'post'
  const response = await api[method](OWNER_ENDPOINTS.REVIEW_REPLY(reviewId), { text })
  return response.data
}

// The "Get verified" card. Resolves to { status, note, documentName, submittedAt, reviewedAt }.
// status: 'unverified', 'pending', 'approved' (= verified) or 'rejected' (note says why)
export async function getVerificationStatus() {
  const response = await api.get(OWNER_ENDPOINTS.VERIFICATION)
  return response.data
}

// Sends one document (pdf, jpg or png, up to 5 MB) as multipart form data, like the listing photos
export async function requestVerification(file) {
  const formData = new FormData()
  formData.append('document', file)
  const response = await api.post(OWNER_ENDPOINTS.VERIFICATION, formData)
  return response.data
}
