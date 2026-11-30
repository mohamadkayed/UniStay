// Screen 38 + review of screens 30–38: roles, suspension, full flows, every change logged, the log endpoint.
// `node tests/38-admin-review.test.js clean` only removes the test data.
import fs from 'node:fs'
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI, apiCall as call, isInSearch as inSearch } from './helpers.js'
const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const col = (name) => db.collection(name)
const now = new Date(), PW = 'Review2026x', hash = await bcrypt.hash(PW, 10)
const people = [['ar.admin', 'admin', 'Rima Admin'], ['ar.admin2', 'admin', 'Sami Admin'], ['ar.owner', 'owner', 'Nabil Owner'], ['ar.student', 'student', 'Dana Student']]
const emails = people.map(([name]) => `${name}@unistay.test`)
let passed = 0, failed = 0
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : extra}`) }

async function cleanup() {
  const ids = (await col('users').find({ email: { $in: emails } }).toArray()).map((u) => u._id)
  const lids = (await col('listings').find({ owner: { $in: ids } }).toArray()).map((l) => l._id)
  const uniIds = (await col('universities').find({ name: /^Test University/ }).toArray()).map((u) => u._id)
  const reportIds = (await col('reports').find({ reporter: { $in: ids } }).toArray()).map((r) => r._id)
  const reviewIds = (await col('reviews').find({ listing: { $in: lids } }).toArray()).map((r) => r._id)
  await col('reviews').deleteMany({ _id: { $in: reviewIds } })
  await col('reports').deleteMany({ _id: { $in: reportIds } })
  await col('verificationRequests').deleteMany({ owner: { $in: ids } })
  await col('listings').deleteMany({ _id: { $in: lids } })
  await col('campuses').deleteMany({ university: { $in: uniIds } })
  await col('universities').deleteMany({ _id: { $in: uniIds } })
  await col('notifications').deleteMany({ user: { $in: ids } })
  await col('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: [...ids, ...lids, ...uniIds, ...reportIds, ...reviewIds] } }] })
  await col('users').deleteMany({ _id: { $in: ids } })
}
await cleanup()
if (process.argv[2] === 'clean') { await client.close(); process.exit(0) }

const id = {}
for (const [index, [name, role, fullName]] of people.entries()) {
  id[name] = (await col('users').insertOne({ fullName, email: `${name}@unistay.test`, phone: `7100004${index}`, passwordHash: hash, role, status: 'active', gender: 'female', ...(role === 'owner' && { ownerProfile: { isVerified: false } }), createdAt: now, updatedAt: now })).insertedId
}
const base = await col('listings').findOne({ title: 'Gemmayzeh Single Room' })
delete base._id
const listingId = (await col('listings').insertOne({ ...base, isSeed: false, title: 'AR Flow Studio', owner: id['ar.owner'], status: 'draft', proofDocument: { name: 'deed.pdf', url: 'seed-deed-hadi-nasser.pdf', uploadedAt: now }, adminFeedback: [], lastConfirmedAt: now, createdAt: now, updatedAt: now })).insertedId

const loginRes = async (email) => fetch(`${API_URL}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PW }) })
const login = async (email) => (await (await loginRes(email)).json()).token
const T = {}
for (const email of emails) T[email.split('@')[0]] = await login(email)
try {
  // ---- 1. Every /api/admin route rejects students and owners ----
  const routeFile = fs.readFileSync(new URL('../src/routes/admin.routes.js', import.meta.url), 'utf8')
  const routes = [...routeFile.matchAll(/router\.(get|post|put|patch|delete)\('([^']+)'/g)].map(([, method, path]) => [method.toUpperCase(), path.replace(/:\w+/g, '000000000000000000000000')])
  let blocked = 0
  for (const [method, path] of routes) {
    const body = method === 'GET' ? undefined : {}
    const [none, student, owner] = await Promise.all([call(`/admin${path}`, null, method, body), call(`/admin${path}`, T['ar.student'], method, body), call(`/admin${path}`, T['ar.owner'], method, body)])
    if (none.status === 401 && student.status === 403 && owner.status === 403) blocked++
    else console.log('   not blocked:', method, path, none.status, student.status, owner.status)
  }
  check(`all ${routes.length} admin routes: 401 without token, 403 for student and owner`, routes.length >= 24 && blocked === routes.length, `${blocked}/${routes.length}`)

  // ---- 2. Flow: submit → reject → fix → resubmit → approve → in search ----
  check('owner submits the draft', (await call(`/owner/listings/${listingId}/submit`, T['ar.owner'], 'POST')).status === 200)
  check('it is in the moderation queue', (await call('/admin/listings/pending?limit=50', T['ar.admin'])).body.listings.some((l) => String(l._id) === String(listingId)))
  check('admin rejects with a message', (await call(`/admin/listings/${listingId}/review`, T['ar.admin'], 'PATCH', { decision: 'rejected', message: 'Please say if the rent includes the generator.' })).status === 200)
  const ownerNote = await col('notifications').findOne({ user: id['ar.owner'], type: 'listing_rejected' })
  check('owner is told, linking to the feedback page', ownerNote?.link === `/owner/listings/${listingId}/feedback`)
  const fix = await call(`/owner/listings/${listingId}`, T['ar.owner'], 'PUT', { description: 'A quiet single room in Gemmayzeh. The rent includes the generator, water and Wi-Fi; electricity is paid separately.' })
  check('owner fixes the description', fix.status === 200, JSON.stringify(fix.body).slice(0, 200))
  check('owner resubmits', (await call(`/owner/listings/${listingId}/submit`, T['ar.owner'], 'POST')).status === 200)
  const queueRow = (await call('/admin/listings/pending?limit=50', T['ar.admin'])).body.listings.find((l) => String(l._id) === String(listingId))
  check('queue marks it Resubmitted', queueRow?.isResubmitted === true)
  check('not in search while pending', !(await inSearch(listingId)))
  check('admin approves', (await call(`/admin/listings/${listingId}/review`, T['ar.admin'], 'PATCH', { decision: 'approved' })).status === 200)
  check('approved listing is in search and its page opens', (await inSearch(listingId)) && (await call(`/dorms/${listingId}`)).status === 200)

  // ---- 3. Flow: report → suspend owner → hidden → reactivate → back ----
  const ownerOldToken = T['ar.owner']
  const report = await call('/reports', T['ar.student'], 'POST', { targetType: 'dorm', targetId: String(listingId), reason: 'scam', details: 'He asked for a deposit by money transfer before any visit.' })
  check('student reports the listing', report.status === 201, JSON.stringify(report.body))
  const suspend = await call(`/admin/reports/${report.body._id}`, T['ar.admin'], 'PATCH', { status: 'resolved', action: 'suspend_user', note: 'Asking for money before any visit.' })
  check('admin resolves the report by suspending the owner', suspend.status === 200, JSON.stringify(suspend.body))
  check('the listing is hidden: not in search, page 404', !(await inSearch(listingId)) && (await call(`/dorms/${listingId}`)).status === 404)
  check('suspended owner cannot log in (403)', (await loginRes('ar.owner@unistay.test')).status === 403)
  check('...and the old token stops working (403)', (await call('/auth/me', ownerOldToken)).status === 403 && (await call('/owner/listings', ownerOldToken)).status === 403)
  check('reporter is told the report was reviewed', await col('notifications').countDocuments({ user: id['ar.student'], title: 'Your report was reviewed' }) === 1)
  check('admin reactivates the owner', (await call(`/admin/users/${id['ar.owner']}/status`, T['ar.admin'], 'PATCH', { status: 'active' })).status === 200)
  check('the listing is back in search', await inSearch(listingId))
  check('owner can log in again, old token works again', (await loginRes('ar.owner@unistay.test')).status === 200 && (await call('/auth/me', ownerOldToken)).status === 200)

  // ---- 4. The remaining admin actions, so every kind of change is done once ----
  await col('listings').updateOne({ _id: listingId }, { $set: { lastConfirmedAt: new Date(Date.now() - 40 * 86400000) } })
  check('remind owner', (await call('/admin/listings/remind', T['ar.admin'], 'POST', { listingIds: [String(listingId)] })).status === 200)
  check('hide listing', (await call(`/admin/listings/${listingId}/visibility`, T['ar.admin'], 'PATCH', { isHidden: true, reason: 'Checking the photos again.' })).status === 200)
  check('unhide listing', (await call(`/admin/listings/${listingId}/visibility`, T['ar.admin'], 'PATCH', { isHidden: false })).status === 200)
  await col('verificationRequests').insertMany([
    { owner: id['ar.owner'], documents: [{ name: 'deed.pdf', url: 'seed-deed-hadi-nasser.pdf' }], status: 'pending', adminNote: '', reviewedBy: null, createdAt: new Date(Date.now() - 1000), updatedAt: now },
  ])
  check('reject verification', (await call(`/admin/verifications/${id['ar.owner']}`, T['ar.admin'], 'PATCH', { status: 'rejected', note: 'The name on the deed is not yours.' })).status === 200)
  await col('verificationRequests').insertOne({ owner: id['ar.owner'], documents: [{ name: 'lease.pdf', url: 'seed-lease-lara-mansour.pdf' }], status: 'pending', adminNote: '', reviewedBy: null, createdAt: now, updatedAt: now })
  check('approve verification', (await call(`/admin/verifications/${id['ar.owner']}`, T['ar.admin'], 'PATCH', { status: 'approved' })).status === 200)
  const reviewId = (await col('reviews').insertOne({ listing: listingId, student: id['ar.student'], inquiry: new mongodb.ObjectId(), ratings: {}, overall: 1, comment: 'Call him at 03 000 000', status: 'visible', createdAt: now, updatedAt: now })).insertedId
  check('hide review', (await call(`/admin/reviews/${reviewId}/visibility`, T['ar.admin'], 'PATCH', { isHidden: true, reason: 'Personal information' })).status === 200)
  check('restore review', (await call(`/admin/reviews/${reviewId}/visibility`, T['ar.admin'], 'PATCH', { isHidden: false })).status === 200)
  const report2 = await call('/reports', T['ar.student'], 'POST', { targetType: 'user', targetId: String(id['ar.owner']), reason: 'spam', details: 'Sent the same message three times.' })
  check('dismiss a report', (await call(`/admin/reports/${report2.body._id}`, T['ar.admin'], 'PATCH', { status: 'dismissed' })).status === 200)
  const uni = await call('/admin/universities', T['ar.admin'], 'POST', { name: 'Test University Log', shortName: 'TUL' })
  check('create + update a university', uni.status === 201 && (await call(`/admin/universities/${uni.body._id}`, T['ar.admin'], 'PUT', { name: 'Test University Log', shortName: 'TUL', isActive: false })).status === 200)
  // The second admin does one thing, for the admin filter
  check('second admin suspends the student', (await call(`/admin/users/${id['ar.student']}/status`, T['ar.admin2'], 'PATCH', { status: 'suspended', reason: 'Testing the admin filter.' })).status === 200)

  // ---- 5. Every admin change appears in the log ----
  const ALL = ['listing_approved', 'listing_rejected', 'listing_hidden', 'listing_unhidden', 'owner_reminded', 'user_suspended', 'user_reactivated', 'owner_verified', 'owner_rejected', 'report_resolved', 'report_dismissed', 'review_hidden', 'review_restored', 'university_created', 'university_updated']
  const logged = await col('activityLogs').distinct('action', { actor: { $in: [id['ar.admin'], id['ar.admin2']] } })
  const missing = ALL.filter((action) => !logged.includes(action))
  check('all 15 kinds of admin change are in the log', missing.length === 0, `missing: ${missing}`)

  // ---- 6. GET /api/admin/logs ----
  const mine = `adminId=${id['ar.admin']}`
  const all = await call(`/admin/logs?${mine}`, T['ar.admin'])
  check('logs: 25 per page, newest first, admin name', all.status === 200 && all.body.logs.length <= 25 && all.body.logs[0].admin.fullName === 'Rima Admin' && new Date(all.body.logs[0].createdAt) >= new Date(all.body.logs.at(-1).createdAt), JSON.stringify(all.body.logs?.[0]))
  check('logs: admin list for the filter', all.body.admins.some((a) => a.fullName === 'Sami Admin'))
  const byAction = await call(`/admin/logs?${mine}&action=listing_rejected`, T['ar.admin'])
  check('filter by action, readable target name', byAction.body.total === 1 && byAction.body.logs[0].targetName === 'AR Flow Studio', JSON.stringify(byAction.body.logs?.[0]))
  const byAdmin2 = await call(`/admin/logs?adminId=${id['ar.admin2']}`, T['ar.admin'])
  check('filter by admin', byAdmin2.body.total === 1 && byAdmin2.body.logs[0].action === 'user_suspended' && byAdmin2.body.logs[0].targetName === 'Dana Student')
  const reminded = await call(`/admin/logs?${mine}&action=owner_reminded`, T['ar.admin'])
  check('target name looked up when not copied (reminded owner)', reminded.body.logs[0]?.targetName === 'Nabil Owner', JSON.stringify(reminded.body.logs?.[0]))
  const reviewLog = await call(`/admin/logs?${mine}&action=review_hidden`, T['ar.admin'])
  check('review entry has its listing id for the link', reviewLog.body.logs[0]?.listingId === String(listingId))
  const today = new Date().toLocaleDateString('en-CA')
  const yesterday = new Date(Date.now() - 86400000).toLocaleDateString('en-CA')
  check('date range today = all of mine', (await call(`/admin/logs?${mine}&from=${today}&to=${today}`, T['ar.admin'])).body.total === all.body.total)
  check('date range yesterday = none of mine', (await call(`/admin/logs?${mine}&to=${yesterday}`, T['ar.admin'])).body.total === 0)
  check('from after to -> 400', (await call(`/admin/logs?from=${today}&to=${yesterday}`, T['ar.admin'])).status === 400)
  check('bad date -> 400', (await call('/admin/logs?from=20-11-2026', T['ar.admin'])).status === 400)
  check('unknown action -> 400', (await call('/admin/logs?action=deleted_everything', T['ar.admin'])).status === 400)
  check('bad adminId -> 400', (await call('/admin/logs?adminId=abc', T['ar.admin'])).status === 400)
  const someLog = all.body.logs[0]._id
  const [put, del] = await Promise.all([call(`/admin/logs/${someLog}`, T['ar.admin'], 'PUT', {}), call(`/admin/logs/${someLog}`, T['ar.admin'], 'DELETE')])
  check('logs are read-only: PUT and DELETE -> 404', put.status === 404 && del.status === 404)
  check('dashboard feed still works (limit=8)', (await call('/admin/logs?limit=8', T['ar.admin'])).body.logs.length === 8)
} finally {
  if (process.argv[2] !== 'keep') await cleanup()
  console.log(`\n${passed} passed, ${failed} failed`)
  await client.close()
}
