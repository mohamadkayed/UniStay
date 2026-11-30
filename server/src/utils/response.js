import { env } from '../config/env.js'

// The list inside a paginated answer has a different name in each endpoint. Mobile always gets it as "items".
const LIST_KEYS = ['dorms', 'requests', 'notifications', 'reviews', 'listings'] // the owner inbox has both requests and listings: requests comes first

// A photo is saved as a bare file name ("abc.jpg") or as "/seed-photos/room.jpg". Mobile needs the full address.
function toFullUrl(url) {
  if (typeof url !== 'string' || url.startsWith('http')) return url
  if (url.startsWith('/')) return `${env.PUBLIC_BASE_URL}${url}`
  return `${env.PUBLIC_BASE_URL}/uploads/listings/${url}`
}

// Plain objects and arrays only: ObjectId and Date must stay as they are
function isPlainObject(value) {
  return value !== null && typeof value === 'object' && Object.getPrototypeOf(value) === Object.prototype
}

function fullPhoto(photo) {
  return isPlainObject(photo) ? { ...photo, url: toFullUrl(photo.url) } : toFullUrl(photo)
}

// Copies the data and turns every photo url into a full url
function withFullPhotoUrls(value) {
  if (Array.isArray(value)) return value.map(withFullPhotoUrls)
  if (!isPlainObject(value)) return value

  const copy = {}
  Object.entries(value).forEach(([key, item]) => {
    if (key === 'photos' && Array.isArray(item)) copy[key] = item.map(fullPhoto)
    else if (key === 'photo') copy[key] = fullPhoto(item)
    else copy[key] = withFullPhotoUrls(item)
  })
  return copy
}

// A page of results: { items, page, limit, total, totalPages, ...extras like counts }
function renameListToItems(body) {
  if (!isPlainObject(body) || body.totalPages === undefined) return body
  const listKey = LIST_KEYS.find((key) => Array.isArray(body[key]))
  if (!listKey) return body

  const { [listKey]: items, pages, ...rest } = body // eslint-disable-line no-unused-vars
  return { items, ...rest }
}

// Success answer for mobile: { success: true, data, message }
export function buildSuccessBody(body) {
  const fullBody = renameListToItems(withFullPhotoUrls(body))
  if (!isPlainObject(fullBody)) return { success: true, data: fullBody, message: '' }

  const { message = '', ...data } = fullBody
  // An answer that is only a message ("Account created") has no data
  return { success: true, data: Object.keys(data).length > 0 ? data : null, message }
}

// Error answer, for every client: { success: false, message, errors? }. "code" stays: the website reads it.
export function buildErrorBody(message, errors, code) {
  const body = { success: false, message }
  if (errors) body.errors = errors
  if (code) body.code = code
  return body
}
