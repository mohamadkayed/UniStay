// Tests screen 30's API: GET /api/admin/stats and GET /api/admin/logs. Temporary data is removed at the end.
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
const call = async (path, token) => {
  const res = await fetch(base + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
  return { status: res.status, json: await res.json() }
}

const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const now = new Date()
const hash = await bcrypt.hash('DashCheck2026x', 10)
const make = async (email, role, fullName) => (await db.collection('users').insertOne({ fullName, email, phone: '71000009', passwordHash: hash, role, status: 'active', gender: 'female', createdAt: now, updatedAt: now })).insertedId
const adminId = await make('dash.admin@unistay.test', 'admin', 'Rana Admin')
const studentId = await make('dash.student@unistay.test', 'student', 'Dash Student')
const login = async (email) => (await (await fetch(`${base}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: 'DashCheck2026x' }) })).json()).token

try {
  const admin = await login('dash.admin@unistay.test')
  const student = await login('dash.student@unistay.test')

  console.log('--- GET /api/admin/stats')
  const stats = await call('/admin/stats', admin)
  check('admin → 200', stats.status, 200)
  // Compare every number with a direct count in the database
  const users = db.collection('users')
  const listings = db.collection('listings')
  const expected = {
    students: await users.countDocuments({ role: 'student' }),
    owners: await users.countDocuments({ role: 'owner' }),
    approved: await listings.countDocuments({ status: 'approved' }),
    pending: await listings.countDocuments({ status: 'pending' }),
    openReports: await db.collection('reports').countDocuments({ status: { $in: ['open', 'in_review'] } }),
    pendingVerifications: await db.collection('verificationRequests').countDocuments({ status: 'pending' }),
  }
  check('numbers match the database', {
    students: stats.json.students, owners: stats.json.owners, approved: stats.json.listingsByStatus.approved,
    pending: stats.json.listingsByStatus.pending, openReports: stats.json.openReports, pendingVerifications: stats.json.pendingVerifications,
  }, expected)
  check('stale listings (35 + 70 days)', stats.json.staleListings, 2)
  check('student → 403', (await call('/admin/stats', student)).status, 403)
  check('no token → 401', (await call('/admin/stats')).status, 401)
  const started = Date.now()
  for (let i = 0; i < 20; i++) await call('/admin/stats', admin)
  console.log(`      20 stats calls: ${((Date.now() - started) / 20).toFixed(1)} ms each`)

  console.log('--- GET /api/admin/logs')
  // 9 temporary entries, one minute apart, newest = "temp 9"
  await db.collection('activityLogs').insertMany(Array.from({ length: 9 }, (_, index) => ({
    actor: adminId, actorType: 'admin', action: 'listing_approved', targetType: 'listing', targetId: new mongodb.ObjectId(),
    details: { title: `temp ${index + 1}` }, dashTest: true, createdAt: new Date(now.getTime() + index * 60000), updatedAt: now,
  })))
  const logs = await call('/admin/logs?limit=8', admin)
  check('limit=8 → 8 entries', logs.json.logs.length, 8)
  check('newest first', [logs.json.logs[0].details.title, logs.json.logs[7].details.title], ['temp 9', 'temp 2'])
  check('admin name joined', logs.json.logs[0].admin.fullName, 'Rana Admin')
  check('page info', [logs.json.total >= 10, logs.json.page, logs.json.pages >= 2], [true, 1, true])
  const seedEntry = (await call('/admin/logs?limit=50', admin)).json.logs.find((entry) => entry.action === 'user_suspended')
  check('seeded entry: admin name + details', [seedEntry?.admin.fullName, seedEntry?.details.name], ['Seed Admin', 'Ziad Khoury'])
  check('limit=51 → 400', (await call('/admin/logs?limit=51', admin)).status, 400)
  check('page=0 → 400', (await call('/admin/logs?page=0', admin)).status, 400)
  check('student → 403', (await call('/admin/logs', student)).status, 403)
} finally {
  await db.collection('activityLogs').deleteMany({ dashTest: true })
  await db.collection('users').deleteMany({ _id: { $in: [adminId, studentId] } })
  console.log(`\n${passed} passed, ${failed} failed (temporary entries and users removed)`)
  await client.close()
}
