// Demo data. Run with: npm run seed
// Everything it creates has isSeed: true. Running it again deletes only those documents, then creates them again.
// Your own documents are kept. The only change to them: amenities and room types get their "key".
import { connectDB } from '../src/config/db.js'
import { calculateMonthlyTotal } from '../src/services/cost.service.js'
import { findNearbyCampuses } from '../src/utils/nearbyCampuses.js'
import { AMENITY_KEYS, CAMPUSES, LISTINGS, makePhotos, ROOM_TYPE_KEYS, STATUS_LISTINGS, UNIVERSITIES, USERS } from './seedData.js'
import { seedAdmin } from './seedAdmin.js'
import { seedNotifications } from './seedNotifications.js'
import { seedRoommates } from './seedRoommates.js'
import { seedUsers } from './seedUsers.js'

const ALL_LISTINGS = [...LISTINGS, ...STATUS_LISTINGS]
const COST_NAMES = ['Generator', 'Electricity', 'Water', 'Internet']
const DAY_MS = 24 * 60 * 60 * 1000
const now = new Date()
const stamp = { isSeed: true, createdAt: now, updatedAt: now }

function getSeedPassword() {
  const password = process.env.SEED_PASSWORD
  if (!password) throw new Error('Set SEED_PASSWORD in .env first: it is the password of the demo accounts.')
  return password
}

async function clearSeededData(db) {
  // First what points at the seeded users and listings, while we can still find them
  const users = await db.collection('users').find({ isSeed: true }).project({ _id: 1 }).toArray()
  const userIds = users.map((user) => user._id)
  const listings = await db.collection('listings').find({ isSeed: true }).project({ _id: 1 }).toArray()
  const listingIds = listings.map((listing) => listing._id)
  await db.collection('wishlists').deleteMany({ $or: [{ student: { $in: userIds } }, { listing: { $in: listingIds } }] })
  await db.collection('notifications').deleteMany({ user: { $in: userIds } })
  await db.collection('roommateRequests').deleteMany({ $or: [{ sender: { $in: userIds } }, { receiver: { $in: userIds } }] })

  const inquiryFilter = { $or: [{ student: { $in: userIds } }, { listing: { $in: listingIds } }] }
  const inquiries = await db.collection('inquiries').find(inquiryFilter).project({ _id: 1 }).toArray()
  await db.collection('reviews').deleteMany({ $or: [{ student: { $in: userIds } }, { listing: { $in: listingIds } }] })
  await db.collection('reports').deleteMany({ reporter: { $in: userIds } })
  await db.collection('messages').deleteMany({ conversation: { $in: inquiries.map((inquiry) => inquiry._id) } })
  await db.collection('inquiries').deleteMany(inquiryFilter)

  for (const name of ['listings', 'users', 'campuses', 'universities', 'amenities', 'roomTypes']) {
    await db.collection(name).deleteMany({ isSeed: true })
  }
}

async function seedUniversities(db) {
  for (const { shortName, name } of UNIVERSITIES) {
    await db.collection('universities').updateOne(
      { shortName },
      { $setOnInsert: { name, shortName, isActive: true, ...stamp } },
      { upsert: true },
    )
  }
  const universities = await db.collection('universities').find().toArray()
  return new Map(universities.map((item) => [item.shortName, item._id]))
}

async function seedCampuses(db, universityIds) {
  for (const { university, name, city, lat, lng } of CAMPUSES) {
    await db.collection('campuses').updateOne(
      { university: universityIds.get(university), name },
      { $setOnInsert: { city, location: { lat, lng }, isActive: true, ...stamp } },
      { upsert: true },
    )
  }
  return db.collection('campuses').find({ isActive: true }).toArray()
}

// Adds the short key to each document, creating the document only if it's missing. Returns key → id.
async function seedKeys(db, collectionName, items) {
  const ids = new Map()
  for (const { name, key } of items) {
    const document = await db.collection(collectionName).findOneAndUpdate(
      { name },
      { $set: { key, updatedAt: now }, $setOnInsert: { isActive: true, isSeed: true, createdAt: now } },
      { upsert: true, returnDocument: 'after' },
    )
    ids.set(key, document._id)
  }
  return ids
}

const daysAgo = (days) => new Date(now.getTime() - days * DAY_MS)
// The fields that depend on the status. Rows without a status are approved, like before.
function getStatusFields(row) {
  const status = row.status || 'approved'
  const fields = { status }
  if (status === 'approved') fields.lastConfirmedAt = daysAgo(row.confirmed)
  if (row.submitted) fields.submittedAt = daysAgo(row.submitted)
  fields.adminFeedback = (row.feedback || []).map(([feedbackStatus, message, days]) => ({ status: feedbackStatus, message, createdAt: daysAgo(days) }))
  return fields
}

async function seedListings(db, { campuses, userIds, roomTypeIds, amenityIds }) {
  const documents = ALL_LISTINGS.map((row, index) => {
    const location = { address: row.address, city: row.city, lat: row.lat, lng: row.lng }
    const extraCosts = row.costs.map((amount, costIndex) => ({ name: COST_NAMES[costIndex], amount, frequency: 'monthly' }))
    return {
      owner: userIds[row.owner],
      roomType: roomTypeIds.get(row.roomType),
      amenities: row.amenities.map((key) => amenityIds.get(key)),
      nearbyCampuses: findNearbyCampuses(location, campuses),
      title: row.title,
      description: `${row.title} is close to campus, with all monthly costs listed upfront.`,
      propertyType: row.propertyType,
      genderPolicy: row.genderPolicy,
      location,
      rent: row.rent,
      deposit: row.rent,
      extraCosts,
      totalMonthlyCost: calculateMonthlyTotal({ rent: row.rent, costs: extraCosts }),
      capacity: row.roomType === 'single' ? 1 : row.roomType === 'double' ? 2 : 4,
      minLeaseMonths: 4,
      rules: ['No smoking inside', 'Quiet hours after 11 PM'],
      photos: makePhotos(index).slice(0, row.photoCount ?? 3),
      availability: row.availability,
      ...getStatusFields(row),
      viewsCount: 0,
      ...stamp,
    }
  })
  await db.collection('listings').insertMany(documents)
}

async function seed() {
  const password = getSeedPassword()
  const db = await connectDB()
  await clearSeededData(db)

  const universityIds = await seedUniversities(db)
  const campuses = await seedCampuses(db, universityIds)
  const roomTypeIds = await seedKeys(db, 'roomTypes', ROOM_TYPE_KEYS)
  const amenityIds = await seedKeys(db, 'amenities', AMENITY_KEYS)
  const userIds = await seedUsers(db, { password, stamp, campuses, roomTypeIds, amenityIds })
  await seedListings(db, { campuses, userIds, roomTypeIds, amenityIds })
  const notificationCount = await seedNotifications(db, userIds.student, stamp)
  const roommateCount = await seedRoommates(db, { password, stamp, campuses, universityIds })
  const admin = await seedAdmin(db, { password, stamp, userIds })

  console.log(`Seeded: ${universityIds.size} universities, ${campuses.length} campuses, ${4 + roommateCount + admin.users} users, ${ALL_LISTINGS.length} listings, ${notificationCount} notifications, ${admin.reports} reports, ${admin.reviews} reviews.`)
  console.log(`Log in with: ${Object.values(USERS).map((user) => user.email).join(', ')} (password: SEED_PASSWORD in .env)`)
}

seed()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(`Seed failed: ${error.message}`)
    process.exit(1)
  })
