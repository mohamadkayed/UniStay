import { getListingsCollection } from '../models/listings.model.js'
import { AppError } from '../utils/AppError.js'
import { loadKeyMaps } from './listingView.js'
import { notifyAdmins } from './notification.service.js'
import { findOwnListing, toOwnerListing } from './ownerListings.service.js'

const SUBMITTABLE_STATUSES = ['draft', 'rejected']
const MIN_PHOTOS = 3
const MIN_DESCRIPTION = 50 // the same as the listing form in the client

// Why a listing in this status can't be submitted
const CANNOT_SUBMIT = {
  pending: 'This listing is already waiting for review.',
  // Editing a live listing sends it back to review by itself, so there is nothing to submit
  approved: 'This listing is already live. Your edits are sent for review automatically when you save them.',
}

// What a student needs to decide. Each missing field gets its own message, like a form.
function findMissingFields(listing) {
  const missing = {}
  if (!listing.title) missing.title = 'Add a title'
  if ((listing.description || '').length < MIN_DESCRIPTION) missing.description = `Write a description of at least ${MIN_DESCRIPTION} characters`
  if (!listing.propertyType) missing.propertyType = 'Choose the property type'
  if (!listing.genderPolicy) missing.genderPolicy = 'Choose who can live here'
  if (!listing.roomType) missing.roomType = 'Choose the room type'
  if (!(listing.rent > 0)) missing.rent = 'Add the monthly rent'
  if (!listing.capacity) missing.capacity = 'Add how many students fit'
  if (!listing.nearbyCampuses?.length) missing.university = 'Choose the nearest university'
  const { address, city, lat, lng } = listing.location || {}
  if (!address || !city || lat === undefined || lng === undefined) missing.location = 'Add the address, city and map position'
  if ((listing.photos || []).length < MIN_PHOTOS) missing.photos = `Add at least ${MIN_PHOTOS} photos`
  // The admin checks it before approving: a deed or lease shows the owner may rent this place
  if (!listing.proofDocument) missing.proof = 'Add a proof of ownership (a deed or a lease)'
  return missing
}

// feedbackEntry (optional) is added to the end of adminFeedback in the same update
async function saveAndShow(listingId, changes, feedbackEntry) {
  const update = { $set: { ...changes, updatedAt: new Date() } }
  if (feedbackEntry) update.$push = { adminFeedback: feedbackEntry }
  const [updated, keyMaps] = await Promise.all([
    getListingsCollection().findOneAndUpdate({ _id: listingId }, update, { returnDocument: 'after' }),
    loadKeyMaps(),
  ])
  return toOwnerListing(updated, keyMaps)
}

// draft or rejected → pending: now the admin can check it. Every admin gets a notification.
// The 400 lists each missing item in "errors", so the preview can show what is left.
export async function submitListing(ownerId, listingId) {
  const listing = await findOwnListing(ownerId, listingId)
  if (!SUBMITTABLE_STATUSES.includes(listing.status)) throw new AppError(CANNOT_SUBMIT[listing.status] || `A ${listing.status} listing can't be submitted.`, 400)

  const missing = findMissingFields(listing)
  if (Object.keys(missing).length > 0) throw new AppError('Please complete the listing before submitting it.', 400, missing)

  // A rejected listing that comes back gets a "resubmitted" entry, so the history shows the owner answered the feedback
  const now = new Date()
  const isResubmit = listing.status === 'rejected'
  const entry = isResubmit ? { status: 'resubmitted', message: 'Changes made and sent for review again.', createdAt: now } : null
  const submitted = await saveAndShow(listing._id, { status: 'pending', submittedAt: now }, entry)

  const message = isResubmit ? `"${listing.title}" was resubmitted after changes and needs your review.` : `"${listing.title}" was submitted and needs your review.`
  await notifyAdmins('Listing waiting for review', message, `/admin/moderation/${listing._id}`)
  return submitted
}

// Confirming is not an edit: the status stays approved, only "last confirmed" moves to now.
// Only live listings: students never see the others, so there is nothing to confirm.
export async function confirmAvailability(ownerId, listingId, { isAvailable, availableRooms }) {
  const listing = await findOwnListing(ownerId, listingId)
  if (listing.status !== 'approved') throw new AppError('Only live (approved) listings can confirm their availability.', 400)
  if (listing.capacity && availableRooms > listing.capacity) {
    throw new AppError('Please check the highlighted fields.', 400, { availableRooms: `This listing has room for ${listing.capacity} at most` })
  }

  // 0 free rooms means full, even if "available" was chosen. Full means 0 free rooms.
  const isReallyAvailable = isAvailable && availableRooms > 0
  return saveAndShow(listing._id, {
    availability: isReallyAvailable ? 'available' : 'full',
    availableRooms: isReallyAvailable ? availableRooms : 0,
    lastConfirmedAt: new Date(),
  })
}
