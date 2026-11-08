import { getDb } from './db.js'

// One per file in docs/db-schema and src/models. The collections are created in Compass, never from code.
const EXPECTED_COLLECTIONS = [
  'activityLogs', 'amenities', 'authTokens', 'campuses', 'costEstimates', 'inquiries',
  'listings', 'messages', 'notifications', 'reports', 'reviews', 'roommateRequests',
  'roomTypes', 'settings', 'universities', 'users', 'verificationRequests', 'wishlists',
]

// Only reads and warns: a missing collection should not stop the server from starting
export async function checkCollections() {
  const collections = await getDb().listCollections({}, { nameOnly: true }).toArray()
  const existing = collections.map((collection) => collection.name).sort()
  console.log(`Collections found (${existing.length}): ${existing.join(', ')}`)

  const missing = EXPECTED_COLLECTIONS.filter((name) => !existing.includes(name))
  missing.forEach((name) => console.warn(`WARNING: collection "${name}" is missing. Create it in Compass.`))
  if (missing.length === 0) console.log('All expected collections exist.')
}
