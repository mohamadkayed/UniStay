import { mkdirSync, writeFileSync } from 'node:fs'
import bcrypt from 'bcryptjs'
import { makeSamplePdf } from './seedPdf.js'

// Private folder: NOT served by express.static, only the admin download route may send these files
const VERIFICATION_DIR = new URL('../uploads/verification/', import.meta.url)
const DAY_MS = 24 * 60 * 60 * 1000

// Demo data for the admin screens: a suspended student, 2 owners waiting for verification (with a PDF each),
// 4 open reports and 2 low-rating reviews. (The pending and stale listings are in seedData.js.)
export async function seedAdmin(db, { password, stamp, userIds }) {
  const daysAgo = (days) => new Date(stamp.createdAt.getTime() - days * DAY_MS)
  const dated = (days) => ({ isSeed: true, createdAt: daysAgo(days), updatedAt: daysAgo(days) })
  // These two collections are not cleared by seed.js, so the old demo rows are removed here
  await db.collection('verificationRequests').deleteMany({ isSeed: true })
  await db.collection('activityLogs').deleteMany({ isSeed: true })

  const base = { passwordHash: await bcrypt.hash(password, 10), ...stamp }
  const insertUser = async (user) => (await db.collection('users').insertOne({ ...base, ...user })).insertedId

  // 1. A suspended student, and the log entry the admin's action left
  const suspendedId = await insertUser({
    fullName: 'Ziad Khoury', email: 'ziad.suspended@unistay.test', phone: '70555666', role: 'student', gender: 'male',
    status: 'suspended', suspendedReason: 'Sent the same spam message to many owners.', suspendedAt: daysAgo(3), studentProfile: {},
  })
  await db.collection('activityLogs').insertOne({
    actor: userIds.admin, actorType: 'admin', action: 'user_suspended', targetType: 'user', targetId: suspendedId,
    details: { name: 'Ziad Khoury', reason: 'Sent the same spam message to many owners.' }, ...dated(3),
  })

  // 2. Two new owners who sent a document and wait for the "Verified owner" badge
  mkdirSync(VERIFICATION_DIR, { recursive: true })
  const waitingOwners = [
    { fullName: 'Hadi Nasser', email: 'hadi.owner@unistay.test', phone: '71555777', gender: 'male', file: 'seed-deed-hadi-nasser.pdf', document: 'Property deed', days: 2 },
    { fullName: 'Lara Mansour', email: 'lara.owner@unistay.test', phone: '71666888', gender: 'female', file: 'seed-lease-lara-mansour.pdf', document: 'Building management letter', days: 5 },
  ]
  const ownerIds = []
  for (const owner of waitingOwners) {
    const ownerId = await insertUser({
      fullName: owner.fullName, email: owner.email, phone: owner.phone, role: 'owner', gender: owner.gender, status: 'active',
      ownerProfile: { phone: owner.phone, isVerified: false },
    })
    ownerIds.push(ownerId)
    writeFileSync(new URL(owner.file, VERIFICATION_DIR), makeSamplePdf(['UniStay demo document', owner.document, `Owner: ${owner.fullName}`, 'This is sample data, not a real document.']))
    // url keeps only the file name; the folder is fixed on the server
    await db.collection('verificationRequests').insertOne({
      owner: ownerId, documents: [{ name: `${owner.document}.pdf`, url: owner.file }], status: 'pending', adminNote: '', reviewedBy: null, ...dated(owner.days),
    })
  }

  // Seeded listings and students by name, so the rows below read like sentences
  const listingIds = {}
  for (const listing of await db.collection('listings').find({ isSeed: true }).project({ title: 1, owner: 1 }).toArray()) {
    listingIds[listing.title] = listing
  }
  const lara = await db.collection('users').findOne({ email: 'lara.k@unistay.test' })
  const omar = await db.collection('users').findOne({ email: 'omar.m@unistay.test' })

  // 3. Four open reports: three about listings, one about a user
  const reports = [
    { reporter: userIds.student, targetType: 'listing', targetId: listingIds['Jbeil Seaside Double']._id, reason: 'unavailable', details: 'The owner told me it was rented months ago, but it is still listed.', priority: 'medium', days: 1 },
    { reporter: omar._id, targetType: 'listing', targetId: listingIds['Verdun Budget Shared Room']._id, reason: 'wrong_price', details: 'The owner asked for $300, not $210.', priority: 'medium', days: 2 },
    { reporter: lara._id, targetType: 'listing', targetId: listingIds['Makdessi Shared Loft']._id, reason: 'unsafe', details: 'The balcony railing is broken and nobody fixed it.', priority: 'high', days: 4 },
    { reporter: userIds.student, targetType: 'user', targetId: ownerIds[0], reason: 'fake_profile', details: 'He asked me to pay a deposit before showing any room.', priority: 'high', days: 6 },
  ]
  await db.collection('reports').insertMany(reports.map(({ days, ...report }) => ({ ...report, status: 'open', handledBy: null, ...dated(days) })))

  // 4. Two low-rating reviews. A review needs an accepted request first, like in the app.
  const reviews = [
    { student: userIds.student, title: 'Saida Old City Single', overall: 2, ratings: { cleanliness: 1, value: 2, location: 3, owner: 2 }, comment: 'The room was not cleaned before I moved in, and the generator was off most nights.', days: 8 },
    { student: lara._id, title: 'Dam w Farez Studio', overall: 1, ratings: { cleanliness: 2, value: 1, location: 2, owner: 1 }, comment: 'The photos are old. There is no elevator, and the owner stopped answering after I paid the deposit.', days: 12 },
  ]
  for (const { title, days, ...review } of reviews) {
    const listing = listingIds[title]
    const { insertedId: inquiryId } = await db.collection('inquiries').insertOne({
      listing: listing._id, student: review.student, owner: listing.owner, status: 'accepted', moveInDate: daysAgo(days + 60), lastMessageAt: daysAgo(days + 30), ...dated(days + 70),
    })
    await db.collection('reviews').insertOne({ ...review, listing: listing._id, inquiry: inquiryId, status: 'visible', ...dated(days) })
    // Each of these listings has only this review, so its average is this rating
    await db.collection('listings').updateOne({ _id: listing._id }, { $set: { ratingAvg: review.overall, reviewCount: 1 } })
  }

  return { users: 1 + waitingOwners.length, reports: reports.length, reviews: reviews.length }
}
