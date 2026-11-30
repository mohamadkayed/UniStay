import { getListingsCollection } from '../models/listings.model.js'
import { AppError } from '../utils/AppError.js'
import { deleteDocument, hasRealFileType } from '../utils/documentUpload.js'
import { loadKeyMaps } from './listingView.js'
import { findOwnListing, toOwnerListing } from './ownerListings.service.js'

// The proof can change only before the listing is sent: a draft, or a rejected one that is being fixed.
// A pending listing is being checked right now, and a live one was already approved with its proof.
const PROOF_STATUSES = ['draft', 'rejected']

// The owner attaches (or replaces) the deed or lease of ONE listing. multer already saved the file in the private
// folder, so every refusal below also deletes it. Resolves to the owner's view of the listing (it has proof: { name, uploadedAt }).
export async function saveListingProof(ownerId, listingId, file) {
  if (!file) throw new AppError('Choose a document to upload (PDF, JPG or PNG).', 400)

  let listing
  try {
    // findOwnListing gives 404 for another owner's listing: nobody can attach a file to a listing that is not theirs
    listing = await findOwnListing(ownerId, listingId)
    if (!PROOF_STATUSES.includes(listing.status)) throw new AppError(`A ${listing.status} listing can't change its proof.`, 400)
    if (!(await hasRealFileType(file.filename))) throw new AppError('This file is not a real PDF, JPG or PNG.', 400)
  } catch (error) {
    await deleteDocument(file.filename)
    throw error
  }

  const now = new Date()
  const proofDocument = { name: file.originalname.slice(0, 100), url: file.filename, uploadedAt: now }
  // returnDocument 'before' gives the listing as it was just before THIS update, in one step. So if two uploads
  // run at the same time, each one deletes exactly the file it replaced and no old file is left on the disk.
  // The status is checked again in the filter, in case the listing was submitted a moment ago.
  const before = await getListingsCollection().findOneAndUpdate(
    { _id: listing._id, status: { $in: PROOF_STATUSES } },
    { $set: { proofDocument, updatedAt: now } },
    { returnDocument: 'before' },
  )
  if (!before) {
    await deleteDocument(file.filename)
    throw new AppError('This listing was just sent for review, so its proof can\'t change now.', 409)
  }
  if (before.proofDocument) await deleteDocument(before.proofDocument.url)
  return toOwnerListing({ ...before, proofDocument, updatedAt: now }, await loadKeyMaps())
}
