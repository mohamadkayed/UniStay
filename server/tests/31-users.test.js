// Tests screen 31's API with temporary accounts and listings (all removed at the end).
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI } from './helpers.js'

const base = API_URL
for (let i = 0; i < 40; i++) { try { await fetch(`${base}/health`); break } catch { await new Promise((r) => setTimeout(r, 500)) } }
let passed = 0
let failed = 0
const check = (label, actual, expected) => {
  const ok = JSON.stringify(actual) === JSON.stringify(expected)
  ok ? passed++ : failed++
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}: ${JSON.stringify(actual)}${ok ? '' : `  (expected ${JSON.stringify(expected)})`}`)
}
const call = async (method, path, token, body) => {
  const res = await fetch(base + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) })
  const text = await res.text()
  return { status: res.status, json: JSON.parse(text || '{}'), text }
}

const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const now = new Date()
const PASSWORD = 'UsersCheck2026x'
const hash = await bcrypt.hash(PASSWORD, 10)
const make = async (email, role, fullName, extra = {}) => (await db.collection('users').insertOne({ fullName, email, phone: '71000010', passwordHash: hash, role, status: 'active', gender: 'male', createdAt: now, updatedAt: now, usersTest: true, ...extra })).insertedId
const adminId = await make('ut.admin@unistay.test', 'admin', 'UT Admin')
const otherAdminId = await make('ut.admin2@unistay.test', 'admin', 'UT Other Admin')
const ownerId = await make('ut.owner@unistay.test', 'owner', 'UT Owner (a.b)', { ownerProfile: { isVerified: true } })
const studentId = await make('ut.student@unistay.test', 'student', 'UT Student', { studentProfile: {} })
const login = async (email) => (await call('POST', '/auth/login', null, { email, password: PASSWORD })).json.token

// 3 listings for the owner: 2 approved (one already hidden by the admin for another reason) + 1 draft
const template = await db.collection('listings').findOne({ status: 'approved', isSeed: true })
delete template._id // each copy gets its own new id
const listingIds = (await db.collection('listings').insertMany([
  { ...template, owner: ownerId, title: 'UT live 1', status: 'approved', usersTest: true },
  { ...template, owner: ownerId, title: 'UT fake photos', status: 'approved', isHidden: true, hiddenReason: 'Fake photos', usersTest: true },
  { ...template, owner: ownerId, title: 'UT draft', status: 'draft', usersTest: true },
])).insertedIds

try {
  const admin = await login('ut.admin@unistay.test')
  const owner = await login('ut.owner@unistay.test')
  const student = await login('ut.student@unistay.test')

  console.log('--- GET /api/admin/users')
  const all = await call('GET', '/admin/users', admin)
  check('200, 20 per page, newest first', [all.status, all.json.users.length <= 20, all.json.page], [200, true, 1])
  check('never sends passwords or tokens', /passwordHash|passwordChangedAt|token/i.test(all.text), false)
  check('search is case-insensitive (name)', (await call('GET', '/admin/users?search=ut%20STUDENT', admin)).json.users.map((u) => u.email), ['ut.student@unistay.test'])
  check('search by email', (await call('GET', '/admin/users?search=ut.owner@', admin)).json.total, 1)
  check('"." is a real dot, not "any character"', (await call('GET', '/admin/users?search=(a.b)', admin)).json.users.map((u) => u.fullName), ['UT Owner (a.b)'])
  check('".*" matches nothing (escaped), not everyone', (await call('GET', '/admin/users?search=.*', admin)).json.total, 0)
  check('a ReDoS-style pattern is harmless', (await call('GET', '/admin/users?search=(a%2B)%2B%24', admin)).status, 200)
  const owners = await call('GET', '/admin/users?role=owner', admin)
  check('role filter', owners.json.users.every((u) => u.role === 'owner'), true)
  check('status filter (the seeded suspended student)', (await call('GET', '/admin/users?status=suspended', admin)).json.users.map((u) => u.fullName), ['Ziad Khoury'])
  check('owner row has isVerified, student row null', [owners.json.users.find((u) => u._id === String(ownerId)).isVerified, all.json.users.find((u) => u._id === String(studentId)).isVerified], [true, null])
  check('role=boss → 400', (await call('GET', '/admin/users?role=boss', admin)).status, 400)
  check('student → 403', (await call('GET', '/admin/users', student)).status, 403)

  console.log('--- GET /api/admin/users/:id')
  const details = await call('GET', `/admin/users/${ownerId}`, admin)
  check('owner details: counts + verification', [details.json.counts.listings, details.json.counts.reportsAgainst, details.json.verificationStatus], [3, 0, 'unverified'])
  check('details never send the password', /passwordHash/.test(details.text), false)
  check('bad id → 400', (await call('GET', '/admin/users/123', admin)).status, 400)
  check('unknown id → 404', (await call('GET', '/admin/users/aaaaaaaaaaaaaaaaaaaaaaaa', admin)).status, 404)

  console.log('--- PATCH /api/admin/users/:id/status')
  const noReason = await call('PATCH', `/admin/users/${ownerId}/status`, admin, { status: 'suspended' })
  check('suspend without a reason → 400 with a field error', [noReason.status, Boolean(noReason.json.errors?.reason)], [400, true])
  check('status "banned" → 400', (await call('PATCH', `/admin/users/${ownerId}/status`, admin, { status: 'banned', reason: 'Testing it' })).status, 400)
  check('suspend yourself → 400', (await call('PATCH', `/admin/users/${adminId}/status`, admin, { status: 'suspended', reason: 'Testing it' })).status, 400)
  check('suspend another admin → 403', (await call('PATCH', `/admin/users/${otherAdminId}/status`, admin, { status: 'suspended', reason: 'Testing it' })).status, 403)
  check('student cannot use it → 403', (await call('PATCH', `/admin/users/${ownerId}/status`, student, { status: 'suspended', reason: 'Testing it' })).status, 403)

  const suspended = await call('PATCH', `/admin/users/${ownerId}/status`, admin, { status: 'suspended', reason: 'Fake listings reported' })
  check('suspend owner → 200, 1 live listing hidden', [suspended.status, suspended.json.user?.status, suspended.json.changedListings], [200, 'suspended', 1])
  const live = await db.collection('listings').findOne({ _id: listingIds[0] })
  check('live listing hidden with reason "owner suspended"', [live.isHidden, live.hiddenReason], [true, 'owner suspended'])
  check('…and gone from its public page', (await call('GET', `/dorms/${listingIds[0]}`)).status, 404)
  check('the owner\'s token stops working', (await call('GET', '/auth/me', owner)).status, 403)
  check('the owner cannot log in', (await call('POST', '/auth/login', null, { email: 'ut.owner@unistay.test', password: PASSWORD })).status, 403)
  check('suspend again → 400', (await call('PATCH', `/admin/users/${ownerId}/status`, admin, { status: 'suspended', reason: 'Testing it' })).status, 400)
  const notified = await db.collection('notifications').findOne({ user: ownerId, title: 'Your account was suspended' })
  check('owner got a notification with the reason', notified?.message.includes('Fake listings reported'), true)
  const log = await db.collection('activityLogs').findOne({ targetId: ownerId, action: 'user_suspended' })
  check('log entry: admin + name + reason + listings', [String(log?.actor), log?.details], [String(adminId), { name: 'UT Owner (a.b)', reason: 'Fake listings reported', listings: 1 }])

  const reactivated = await call('PATCH', `/admin/users/${ownerId}/status`, admin, { status: 'active' })
  check('reactivate → 200, 1 listing shown again', [reactivated.status, reactivated.json.user?.status, reactivated.json.changedListings], [200, 'active', 1])
  const [shown, stillHidden] = await Promise.all([db.collection('listings').findOne({ _id: listingIds[0] }), db.collection('listings').findOne({ _id: listingIds[1] })])
  check('the suspended-owner listing is visible again', [shown.isHidden, shown.hiddenReason], [undefined, undefined])
  check('the "Fake photos" listing stays hidden', [stillHidden.isHidden, stillHidden.hiddenReason], [true, 'Fake photos'])
  check('suspendedReason removed', 'suspendedReason' in (await db.collection('users').findOne({ _id: ownerId })), false)
  check('the owner can log in again', (await call('POST', '/auth/login', null, { email: 'ut.owner@unistay.test', password: PASSWORD })).status, 200)
  check('reactivation logged', await db.collection('activityLogs').countDocuments({ targetId: ownerId, action: 'user_reactivated' }), 1)
} finally {
  const ids = [adminId, otherAdminId, ownerId, studentId]
  await db.collection('listings').deleteMany({ usersTest: true })
  await db.collection('notifications').deleteMany({ user: { $in: ids } })
  await db.collection('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: ids } }] })
  await db.collection('users').deleteMany({ usersTest: true })
  console.log(`\n${passed} passed, ${failed} failed (temporary users, listings, notifications and logs removed)`)
  await client.close()
}
