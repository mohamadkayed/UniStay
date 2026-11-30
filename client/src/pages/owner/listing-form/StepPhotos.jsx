import { useState } from 'react'
import { ImagePlus, X } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Loader from '../../../components/ui/Loader'
import { removeListingPhoto, uploadListingPhotos } from '../../../services/ownerService'
import { LISTING_PHOTO_LIMITS } from '../../../utils/constants'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { photoUrl } from '../../../utils/photoUrl'
import { resizePhoto } from '../../../utils/resizePhoto'
import { t } from '../../../utils/i18n'

const MB = 1024 * 1024

// Checks the files before uploading, with the same rules as the server, so the owner gets a clear message fast
function checkFiles(files, currentCount) {
  if (currentCount + files.length > LISTING_PHOTO_LIMITS.MAX) return t('A listing can have up to {0} photos. You can add {1} more.', [LISTING_PHOTO_LIMITS.MAX, LISTING_PHOTO_LIMITS.MAX - currentCount])
  if (files.some((file) => !LISTING_PHOTO_LIMITS.TYPES.includes(file.type))) return t('Only JPG, PNG or WEBP photos are allowed.')
  if (files.some((file) => file.size > LISTING_PHOTO_LIMITS.MAX_SIZE_MB * MB)) return t('Each photo must be {0} MB or less.', [LISTING_PHOTO_LIMITS.MAX_SIZE_MB])
  return ''
}

// Step 6: photos are uploaded right away (the listing is already saved by now), so the owner sees them as students will
function StepPhotos({ listingId, photos, onPhotosChange, onNotice }) {
  const [isUploading, setIsUploading] = useState(false)
  const [removingUrl, setRemovingUrl] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleFilesChosen = async (event) => {
    const files = Array.from(event.target.files) // FileList → a normal array
    event.target.value = '' // so choosing the same file again still triggers onChange
    setErrorMessage('')
    const fileError = checkFiles(files, photos.length)
    if (fileError) return setErrorMessage(fileError)

    setIsUploading(true)
    try {
      // Smaller photos upload faster and load faster for students (max 1280 px, about 200 KB each)
      const smallFiles = await Promise.all(files.map((file) => resizePhoto(file)))
      const listing = await uploadListingPhotos(listingId, smallFiles)
      onPhotosChange(listing.photos)
      if (listing.notice) onNotice(listing.notice)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not upload the photos. Please try again.')))
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemove = async (photo) => {
    setErrorMessage('')
    setRemovingUrl(photo.url)
    try {
      // The server finds the photo by the last part of its url (the file name)
      const listing = await removeListingPhoto(listingId, photo.url.split('/').pop())
      onPhotosChange(listing.photos)
      if (listing.notice) onNotice(listing.notice)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not remove the photo. Please try again.')))
    } finally {
      setRemovingUrl('')
    }
  }

  const missing = LISTING_PHOTO_LIMITS.MIN - photos.length
  const isFull = photos.length >= LISTING_PHOTO_LIMITS.MAX

  return (
    <div className="space-y-4">
      <p className={`text-sm ${missing > 0 ? 'font-semibold text-black' : 'text-neutral-600'}`}>
        {missing > 0
          ? t('At least {0} photos are needed to submit. Add {1} more.', [LISTING_PHOTO_LIMITS.MIN, missing])
          : t('{0} of {1} photos. The first one is the cover.', [photos.length, LISTING_PHOTO_LIMITS.MAX])}
      </p>
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {photos.map((photo, index) => (
          <li key={photo.url} className="relative overflow-hidden rounded-lg border border-neutral-200">
            <img src={photoUrl(photo.url)} alt={t('Photo {0}', [index + 1])} className="aspect-[4/3] w-full object-cover" />
            {photo.isCover && <span className="absolute start-2 top-2 rounded-full bg-black px-2 py-0.5 text-xs font-semibold text-white">{t('Cover')}</span>}
            <button type="button" onClick={() => handleRemove(photo)} disabled={Boolean(removingUrl)} aria-label={t('Remove photo {0}', [index + 1])}
              className="absolute end-2 top-2 rounded-full bg-white p-1.5 shadow hover:bg-neutral-100 disabled:opacity-50">
              {removingUrl === photo.url ? <Loader size={14} /> : <X size={14} aria-hidden="true" />}
            </button>
          </li>
        ))}

        {!isFull && (
          // A label wraps the hidden file input, so clicking the whole box opens the file picker
          <li>
            <label className="flex aspect-[4/3] cursor-pointer flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-neutral-300 text-sm font-semibold text-neutral-600 hover:border-black hover:text-black has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-black">
              {isUploading ? <Loader size={20} label={t('Uploading')} /> : <><ImagePlus size={22} aria-hidden="true" />{t('Add photos')}</>}
              <input type="file" accept={LISTING_PHOTO_LIMITS.TYPES.join(',')} multiple onChange={handleFilesChosen} disabled={isUploading} className="sr-only" />
            </label>
          </li>
        )}
      </ul>
      <p className="text-xs text-neutral-500">{t('JPG, PNG or WEBP, up to {0} MB each.', [LISTING_PHOTO_LIMITS.MAX_SIZE_MB])}</p>
    </div>
  )
}

export default StepPhotos
