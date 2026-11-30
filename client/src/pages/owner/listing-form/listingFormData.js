import { LISTING_COST_FIELDS, LISTING_LIMITS } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// Inputs give text, so every number is kept as text in the form and turned into a number only when saving
export const EMPTY_FORM = {
  title: '',
  description: '',
  city: '',
  address: '',
  university: '',
  lat: '',
  lng: '',
  propertyType: '',
  roomType: '',
  genderPolicy: '',
  capacity: '',
  availableRooms: '',
  rent: '',
  deposit: '',
  costs: { generator: '', electricity: '', water: '', internet: '' },
  amenities: [],
  rules: [],
}

const toText = (value) => (value === undefined || value === null ? '' : String(value))

// A listing from the server → the form's values (used when editing)
export function toForm(listing) {
  const costs = { ...EMPTY_FORM.costs }
  LISTING_COST_FIELDS.forEach((field) => {
    const cost = (listing.extraCosts || []).find((item) => item.name.toLowerCase() === field.key)
    costs[field.key] = toText(cost?.amount)
  })

  return {
    title: listing.title || '',
    description: listing.description || '',
    city: listing.location?.city || '',
    address: listing.location?.address || '',
    university: toText(listing.university),
    lat: toText(listing.location?.lat),
    lng: toText(listing.location?.lng),
    propertyType: listing.propertyType || '',
    roomType: listing.roomType || '',
    genderPolicy: listing.genderPolicy || '',
    capacity: toText(listing.capacity),
    availableRooms: toText(listing.availableRooms),
    rent: toText(listing.rent),
    deposit: toText(listing.deposit),
    costs,
    amenities: listing.amenities || [],
    rules: listing.rules || [],
  }
}

// Only what the owner filled in is sent: a draft can be half done, and an empty field must not overwrite anything
function addIfFilled(body, name, value, toValue = (text) => text.trim()) {
  if (value.trim() !== '') body[name] = toValue(value)
}

// The form's values → the body the server expects (field names from the ERD)
export function toBody(form) {
  const body = { title: form.title.trim(), amenities: form.amenities, rules: form.rules }
  addIfFilled(body, 'description', form.description)
  addIfFilled(body, 'university', form.university)
  ;['propertyType', 'roomType', 'genderPolicy'].forEach((name) => addIfFilled(body, name, form[name]))
  ;['capacity', 'availableRooms', 'rent', 'deposit'].forEach((name) => addIfFilled(body, name, form[name], Number))

  const location = {}
  addIfFilled(location, 'city', form.city)
  addIfFilled(location, 'address', form.address)
  addIfFilled(location, 'lat', form.lat, Number)
  addIfFilled(location, 'lng', form.lng, Number)
  if (Object.keys(location).length > 0) body.location = location

  // Each filled cost becomes one item, e.g. { name: 'Generator', amount: 60, frequency: 'monthly' }
  body.extraCosts = LISTING_COST_FIELDS
    .filter((field) => form.costs[field.key].trim() !== '')
    .map((field) => ({ name: field.name, amount: Number(form.costs[field.key]), frequency: 'monthly' }))
  return body
}

const isNumberText = (text) => text.trim() !== '' && !Number.isNaN(Number(text))
const isWholeNumber = (text, min, max) => isNumberText(text) && Number.isInteger(Number(text)) && Number(text) >= min && Number(text) <= max

// Each step's fields. "check" returns an error message, or '' when the value is fine.
// required: the field must be filled before "Next". A draft may skip it, but what is filled must still be valid.
const STEP_FIELDS = [
  [
    { name: 'title', required: true, check: (form) => (form.title.trim().length < LISTING_LIMITS.TITLE_MIN || form.title.trim().length > LISTING_LIMITS.TITLE_MAX ? t('Write between {0} and {1} characters', [LISTING_LIMITS.TITLE_MIN, LISTING_LIMITS.TITLE_MAX]) : '') },
    { name: 'description', required: true, check: (form) => (form.description.trim().length < LISTING_LIMITS.DESCRIPTION_MIN ? t('Write at least {0} characters ({1} so far)', [LISTING_LIMITS.DESCRIPTION_MIN, form.description.trim().length]) : '') },
  ],
  [
    { name: 'city', required: true, check: (form) => (form.city ? '' : t('Choose the city')) },
    { name: 'address', required: true, check: (form) => (form.address.trim().length < 3 ? t('Enter the street and building') : '') },
    { name: 'university', required: true, check: (form) => (form.university ? '' : t('Choose the nearest university')) },
    { name: 'lat', required: true, check: (form) => (isNumberText(form.lat) && Math.abs(Number(form.lat)) <= 90 ? '' : t('Enter a latitude between -90 and 90')) },
    { name: 'lng', required: true, check: (form) => (isNumberText(form.lng) && Math.abs(Number(form.lng)) <= 180 ? '' : t('Enter a longitude between -180 and 180')) },
  ],
  [
    { name: 'propertyType', required: true, check: (form) => (form.propertyType ? '' : t('Choose the property type')) },
    { name: 'roomType', required: true, check: (form) => (form.roomType ? '' : t('Choose the room type')) },
    { name: 'genderPolicy', required: true, check: (form) => (form.genderPolicy ? '' : t('Choose who can live here')) },
    { name: 'capacity', required: true, check: (form) => (isWholeNumber(form.capacity, 1, LISTING_LIMITS.CAPACITY_MAX) ? '' : t('Enter between 1 and {0} students', [LISTING_LIMITS.CAPACITY_MAX])) },
    { name: 'availableRooms', required: true, check: (form) => (isWholeNumber(form.availableRooms, 0, Number(form.capacity) || LISTING_LIMITS.CAPACITY_MAX) ? '' : t('Enter 0 or more, and not more than the capacity')) },
    { name: 'rent', required: true, check: (form) => (isNumberText(form.rent) && Number(form.rent) > 0 ? '' : t('Enter a rent above 0')) },
    { name: 'deposit', required: false, check: (form) => (isNumberText(form.deposit) && Number(form.deposit) >= 0 ? '' : t('Enter 0 or more')) },
  ],
  LISTING_COST_FIELDS.map((field) => ({
    name: field.key, required: false, check: (form) => (isNumberText(form.costs[field.key]) && Number(form.costs[field.key]) >= 0 ? '' : t('Enter 0 or more')),
  })),
  [],
  [],
]

// The value of a field, for the "is it empty?" test. Costs are inside form.costs.
const getValue = (form, name) => (name in form.costs ? form.costs[name] : form[name])

// isDraft: "Save draft" checks only what is filled. Otherwise ("Next") every required field must be filled too.
export function validateStep(stepIndex, form, isDraft) {
  const errors = {}
  STEP_FIELDS[stepIndex].forEach((field) => {
    const isEmpty = String(getValue(form, field.name)).trim() === ''
    if (isEmpty && (isDraft || !field.required)) return
    const message = field.check(form)
    if (message) errors[field.name] = message
  })
  // Even a draft needs a title: it is how the owner finds it in "My listings"
  if (isDraft && !errors.title) {
    const titleError = STEP_FIELDS[0][0].check(form)
    if (titleError) errors.title = titleError
  }
  return errors
}
