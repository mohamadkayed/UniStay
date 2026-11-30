import { LISTING_LIMITS, LISTING_PHOTO_LIMITS } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// What a listing needs before it can be submitted. The same rules as the server (listingStatus.service.js),
// so the button is only enabled when the server will accept it. step: the form step (1–6) that fixes it.
// fileInputId (instead of step): the item is fixed on this same page, by choosing a file in the input with that id.
export function getChecklist(listing) {
  const location = listing.location || {}
  const photoCount = listing.photos.length

  return [
    { key: 'title', label: t('Title'), step: 1, isDone: Boolean(listing.title) },
    {
      key: 'description',
      label: t('Description (at least {0} characters)', [LISTING_LIMITS.DESCRIPTION_MIN]),
      step: 1,
      isDone: (listing.description || '').length >= LISTING_LIMITS.DESCRIPTION_MIN,
    },
    {
      key: 'location',
      label: t('Address, city and map position'),
      step: 2,
      isDone: Boolean(location.address && location.city && location.lat !== undefined && location.lng !== undefined),
    },
    { key: 'university', label: t('Nearest university'), step: 2, isDone: Boolean(listing.university) },
    { key: 'type', label: t('Property type, room type and who can live here'), step: 3, isDone: Boolean(listing.propertyType && listing.roomType && listing.genderPolicy) },
    { key: 'capacity', label: t('Capacity'), step: 3, isDone: listing.capacity > 0 },
    { key: 'rent', label: t('Monthly rent'), step: 3, isDone: listing.rent > 0 },
    {
      key: 'photos',
      label: t('At least {0} photos ({1} now)', [LISTING_PHOTO_LIMITS.MIN, photoCount]),
      step: 6,
      isDone: photoCount >= LISTING_PHOTO_LIMITS.MIN,
    },
    { key: 'proof', label: t('Proof of ownership (a deed or a lease)'), fileInputId: 'listingProof', isDone: Boolean(listing.proof) },
  ]
}
