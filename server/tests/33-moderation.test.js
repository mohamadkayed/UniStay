import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI } from './helpers.js'
const API = API_URL
const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const users = db.collection('users'), listings = db.collection('listings')
const now = new Date(), PW = 'ModTest2026x', hash = await bcrypt.hash(PW, 10)
const emails = ['mt.admin@unistay.test', 'mt.owner@unistay.test', 'mt.student@unistay.test', 'mt.susp@unistay.test']
let passed = 0, failed = 0
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : extra}`) }
async function cleanup() {
  const ids = (await users.find({ email: { $in: emails } }).toArray()).map((u) => u._id)
  const lids = (await listings.find({ owner: { $in: ids } }).toArray()).map((l) => l._id)
  await listings.deleteMany({ _id: { $in: lids } })
  await db.collection('notifications').deleteMany({ $or: [{ user: { $in: ids } }, { recipient: { $in: ids } }] })
  await db.collection('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: lids } }] })
  await users.deleteMany({ _id: { $in: ids } })
}
await cleanup()
if (process.argv[2] === 'clean') { await client.close(); process.exit(0) }
const mk = (email, role, extra = {}) => users.insertOne({ fullName: email.split('@')[0], email, phone: '7100009' + emails.indexOf(email), passwordHash: hash, role, status: 'active', gender: 'male', createdAt: now, updatedAt: now, ...extra })
const adminId = (await mk(emails[0], 'admin')).insertedId
const ownerId = (await mk(emails[1], 'owner', { ownerProfile: { isVerified: true } })).insertedId
await mk(emails[2], 'student')
const suspId = (await mk(emails[3], 'owner', { status: 'suspended', ownerProfile: { isVerified: false } })).insertedId
const base = await listings.findOne({ title: 'Gemmayzeh Single Room' })
delete base._id
const add = async (title, owner, submittedAt, adminFeedback = []) => (await listings.insertOne({ ...base, isSeed: false, title, owner, status: 'pending', submittedAt, adminFeedback, createdAt: now, updatedAt: now })).insertedId
const first = await add('MT First', ownerId, new Date('2020-01-01'))
const second = await add('MT Second', ownerId, new Date('2020-01-02'), [{ status: 'rejected', message: 'Old note', createdAt: new Date('2019-12-30') }])
const third = await add('MT Suspended', suspId, new Date('2020-01-03'))
const raced = await add('MT Race', ownerId, new Date('2020-01-04'))

const login = async (email) => (await (await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PW }) })).json()).token
const adminT = await login(emails[0]), studentT = await login(emails[2])
const call = async (path, token, method = 'GET', body) => {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) })
  return { status: res.status, body: await res.json().catch(() => null) }
}
try {
  check('no token -> 401', (await call('/admin/listings/pending')).status === 401)
  check('student -> 403', (await call('/admin/listings/pending', studentT)).status === 403)
  check('limit=0 -> 400', (await call('/admin/listings/pending?limit=0', adminT)).status === 400)
  const list = await call('/admin/listings/pending', adminT)
  const L = list.body.listings
  check('list 200, oldest first', list.status === 200 && L[0].title === 'MT First' && L[1].title === 'MT Second', JSON.stringify(L?.slice(0, 2).map((x) => x.title)))
  check('fields: photo, city, rent, roomType, owner verified', L[0].photo && L[0].city && L[0].rent > 0 && L[0].roomType && L[0].owner.fullName && L[0].owner.isVerified === true, JSON.stringify(L[0]))
  check('resubmitted flag', L[0].isResubmitted === false && L[1].isResubmitted === true)
  check('total + pages', list.body.total >= 8 && list.body.page === 1 && list.body.pages === 1, JSON.stringify([list.body.total, list.body.pages]))
  check('bad id -> 400', (await call('/admin/listings/abc', adminT)).status === 400)
  check('unknown id -> 404', (await call('/admin/listings/000000000000000000000000', adminT)).status === 404)
  const one = await call(`/admin/listings/${second}`, adminT)
  check('details: feedback + owner contact', one.status === 200 && one.body.adminFeedback.length === 1 && one.body.owner.email === emails[1] && one.body.owner.isVerified && one.body.costSummary && one.body.isResubmitted, JSON.stringify(one.body).slice(0, 300))
  check('student cannot read details -> 403', (await call(`/admin/listings/${second}`, studentT)).status === 403)
  check('reject without message -> 400', (await call(`/admin/listings/${first}/review`, adminT, 'PATCH', { decision: 'rejected' })).status === 400)
  check('reject short message -> 400', (await call(`/admin/listings/${first}/review`, adminT, 'PATCH', { decision: 'rejected', message: 'no' })).status === 400)
  check('bad decision -> 400', (await call(`/admin/listings/${first}/review`, adminT, 'PATCH', { decision: 'maybe' })).status === 400)
  check('message too long -> 400', (await call(`/admin/listings/${first}/review`, adminT, 'PATCH', { decision: 'approved', message: 'x'.repeat(1001) })).status === 400)
  const rej = await call(`/admin/listings/${first}/review`, adminT, 'PATCH', { decision: 'rejected', message: 'Please add a clear bathroom photo.' })
  check('reject -> 200 + next = MT Second', rej.status === 200 && rej.body.status === 'rejected' && String(rej.body.nextListingId) === String(second), JSON.stringify(rej.body))
  const firstDoc = await listings.findOne({ _id: first })
  check('rejected saved + feedback pushed', firstDoc.status === 'rejected' && firstDoc.adminFeedback.at(-1).message === 'Please add a clear bathroom photo.')
  check('review twice -> 400', (await call(`/admin/listings/${first}/review`, adminT, 'PATCH', { decision: 'approved' })).status === 400)
  const app = await call(`/admin/listings/${second}/review`, adminT, 'PATCH', { decision: 'approved' })
  const secondDoc = await listings.findOne({ _id: second })
  check('approve -> live, confirmed today, default message', app.status === 200 && secondDoc.status === 'approved' && secondDoc.lastConfirmedAt > now && secondDoc.adminFeedback.at(-1).message.includes('approved'))
  check('approved listing is public', (await call(`/dorms/${second}`)).status === 200)
  check('suspended owner approve -> 400', (await call(`/admin/listings/${third}/review`, adminT, 'PATCH', { decision: 'approved' })).status === 400)
  check('suspended owner reject -> 200', (await call(`/admin/listings/${third}/review`, adminT, 'PATCH', { decision: 'rejected', message: 'Owner account is suspended.' })).status === 200)
  const both = await Promise.all([1, 2].map(() => call(`/admin/listings/${raced}/review`, adminT, 'PATCH', { decision: 'approved' })))
  const codes = both.map((r) => r.status).sort()
  check('two admins at once -> one 200, one refused', codes[0] === 200 && [400, 409].includes(codes[1]), JSON.stringify(codes))
  const racedDoc = await listings.findOne({ _id: raced })
  check('race: only one feedback entry', racedDoc.adminFeedback.length === 1)
  const notes = await db.collection('notifications').find({ $or: [{ user: ownerId }, { recipient: ownerId }] }).toArray()
  check('owner notified (3)', notes.length === 3 && notes.some((n) => n.link === `/owner/listings/${first}/feedback`), JSON.stringify(notes.map((n) => [n.type, n.link])))
  const logs = await db.collection('activityLogs').find({ actor: adminId }).toArray()
  check('logs written (4)', logs.length === 4 && logs.some((l) => l.action === 'listing_rejected' && l.details.reason) && logs.some((l) => l.action === 'listing_approved'), JSON.stringify(logs.map((l) => [l.action, l.details])))
} finally {
  await cleanup()
  console.log(`\n${passed} passed, ${failed} failed`)
  await client.close()
}
