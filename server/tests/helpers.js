import 'dotenv/config'

// The same settings as the server (.env). The server must be running (npm run dev) before the tests.
export const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017'
export const DB_NAME = process.env.DB_NAME || 'unistay'
export const SERVER_URL = `http://localhost:${process.env.PORT || 5000}`
export const API_URL = `${SERVER_URL}/api`

// The tests create users, listings and reports, then delete them. That is fine on this computer's database,
// but never on a real one, so they stop if the database is not local.
if (!/^mongodb:\/\/(localhost|127\.0\.0\.1)(:|\/|$)/.test(MONGO_URI)) {
  console.error('The tests only run against a local MongoDB (localhost). Check MONGO_URI in .env.')
  process.exit(1)
}

// One API request. token is optional. Resolves to { status, body } (body is null when the answer is not JSON).
export async function apiCall(path, token, method = 'GET', body) {
  const res = await fetch(API_URL + path, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body && JSON.stringify(body),
  })
  return { status: res.status, body: await res.json().catch(() => null) }
}

// Is this listing in the student search? Walks every page of GET /dorms, 50 at a time.
export async function isInSearch(listingId) {
  for (let page = 1; page < 20; page++) {
    const { body } = await apiCall(`/dorms?limit=50&page=${page}`)
    if (body.dorms.some((dorm) => dorm._id === String(listingId))) return true
    if (page >= body.pages) return false
  }
  return false
}

// Uploads one file the way the browser does (multipart form, field name "document"). Resolves to { status, body }.
export async function apiUpload(path, token, bytes, fileName, type, field = 'document') {
  const form = new FormData()
  form.append(field, new Blob([bytes], { type }), fileName)
  const res = await fetch(API_URL + path, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form })
  return { status: res.status, body: await res.json().catch(() => null) }
}
