import dormPlaceholder from '../assets/images/placeholders/dorm-placeholder.jpg'

// VITE_API_URL is "http://localhost:5000/api"; uploaded photos live at "http://localhost:5000/uploads/listings/..."
const SERVER_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, '')

// A photo's url is one of two kinds:
// - "/seed-photos/room.jpg": a demo photo the client serves itself, used as it is
// - "a1b2...c3.jpg": just a file name, uploaded by an owner and served by the server
export function photoUrl(url) {
  if (!url) return dormPlaceholder
  if (url.startsWith('/') || url.startsWith('http')) return url
  return `${SERVER_URL}/uploads/listings/${url}`
}
