import { LISTING_LIMITS, LISTING_PHOTO_LIMITS } from '../../../utils/constants'

// What a listing needs before it can be submitted. The same rules as the server (listingStatus.service.js),
// so the button is only enabled when the server will accept it. step: the form step (1–6) that fixes it.
export function getChecklist(listing) {
  const location = listing.location || {}
  const photoCount = listing.photos.length

  return [
    { key: 'title', label: 'Title', step: 1, isDone: Boolean(listing.title) },
    {
      key: 'description',
      label: `Description (at least ${LISTING_LIMITS.DESCRIPTION_MIN} characters)`,
      step: 1,
      isDone: (listing.description || '').length >= LISTING_LIMITS.DESCRIPTION_MIN,
    },
    {
      key: 'location',
      label: 'Address, city and map position',
      step: 2,
      isDone: Boolean(location.address && location.city && location.lat !== undefined && location.lng !== undefined),
    },
    { key: 'university', label: 'Nearest university', step: 2, isDone: Boolean(listing.university) },
    { key: 'type', label: 'Property type, room type and who can live here', step: 3, isDone: Boolean(listing.propertyType && listing.roomType && listing.genderPolicy) },
    { key: 'capacity', label: 'Capacity', step: 3, isDone: listing.capacity > 0 },
    { key: 'rent', label: 'Monthly rent', step: 3, isDone: listing.rent > 0 },
    {
      key: 'photos',
      label: `At least ${LISTING_PHOTO_LIMITS.MIN} photos (${photoCount} now)`,
      step: 6,
      isDone: photoCount >= LISTING_PHOTO_LIMITS.MIN,
    },
  ]
}
