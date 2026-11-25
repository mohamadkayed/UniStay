import { getListingsCollection } from '../models/listings.model.js'
import { AppError } from '../utils/AppError.js'
import { deletePhotoFiles, MAX_PHOTOS } from '../utils/upload.js'
import { loadKeyMaps } from './listingView.js'
import { findOwnListing, getEditChanges, notifyEditedListing, toEditUpdate, toOwnerListing, withNotice } from './ownerListings.service.js'

async function saveListing(listing, changes, statusChanges) {
  const [updated, keyMaps] = await Promise.all([
    getListingsCollection().findOneAndUpdate({ _id: listing._id }, toEditUpdate(changes, statusChanges), { returnDocument: 'after' }),
    loadKeyMaps(),
  ])
  return toOwnerListing(updated, keyMaps)
}

// multer already saved the files before we could check anything.
// So if this listing isn't the owner's, or it would pass 8 photos, we delete the files again.
export async function addPhotos(ownerId, listingId, files = []) {
  const fileNames = files.map((file) => file.filename)
  try {
    if (fileNames.length === 0) throw new AppError('Choose at least one photo.', 400)
    const listing = await findOwnListing(ownerId, listingId)
    const statusChanges = getEditChanges(listing)
    const photos = listing.photos || []
    if (photos.length + fileNames.length > MAX_PHOTOS) {
      throw new AppError(`A listing can have up to ${MAX_PHOTOS} photos. It has ${photos.length} now.`, 400)
    }

    // Only the file name is saved. The first photo of a listing becomes its cover.
    const hasCover = photos.some((photo) => photo.isCover)
    const newPhotos = fileNames.map((name, index) => ({ url: name, isCover: !hasCover && index === 0 }))
    const updated = await saveListing(listing, { photos: [...photos, ...newPhotos] }, statusChanges)
    if (statusChanges.status) await notifyEditedListing(listing)
    return withNotice(updated, statusChanges)
  } catch (error) {
    await deletePhotoFiles(fileNames)
    throw error
  }
}

// fileName is the last part of the photo's url, so seed photos like "/seed-photos/room.jpg" can be removed too
export async function removePhoto(ownerId, listingId, fileName) {
  const listing = await findOwnListing(ownerId, listingId)
  const statusChanges = getEditChanges(listing)
  const photos = listing.photos || []
  const photo = photos.find((item) => item.url === fileName || item.url.endsWith(`/${fileName}`))
  if (!photo) throw new AppError('This photo does not exist.', 404)

  const remaining = photos.filter((item) => item !== photo)
  // Removing the cover makes the next photo the cover
  if (photo.isCover && remaining.length > 0) remaining[0] = { ...remaining[0], isCover: true }

  const updated = await saveListing(listing, { photos: remaining }, statusChanges)
  await deletePhotoFiles([photo.url])
  if (statusChanges.status) await notifyEditedListing(listing)
  return withNotice(updated, statusChanges)
}
