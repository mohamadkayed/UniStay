// API tests for screen 34. `node tests/34-stale-listings.test.js clean` only removes the test data; `node tests/34-stale-listings.test.js setup` leaves it for the browser.
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI } from './helpers.js'
const API = API_URL
const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const users = db.collection('users'), listings = db.collection('listings')
const now = new Date(), DAY = 86400000, PW = 'StaleTest2026x', hash = await bcrypt.hash(PW, 10)
const emails = ['st.admin@unistay.test', 'st.owner@unistay.test', 'st.owner2@unistay.test', 'st.student@unistay.test']
let passed = 0, failed = 0
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : extra}`) }
async function cleanup() {
  const ids = (await users.find({ email: { $in: emails } }).toArray()).map((u) => u._id)
  const lids = (await listings.find({ owner: { $in: ids } }).toArray()).map((l) => l._id)
  await listings.deleteMany({ _id: { $in: lids } })
  await db.collection('notifications').deleteMany({ user: { $in: ids } })
  await db.collection('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: [...lids, ...ids] } }] })
  await users.deleteMany({ _id: { $in: ids } })
}
await cleanup()
if (process.argv[2] === 'clean') { await client.close(); process.exit(0) }

const mk = (email, role, name) => users.insertOne({ fullName: name, email, phone: '7100008' + emails.indexOf(email), passwordHash: hash, role, status: 'active', gender: 'female', ownerProfile: { isVerified: false }, createdAt: now, updatedAt: now })
const adminId = (await mk(emails[0], 'admin', 'St Admin')).insertedId
const ownerId = (await mk(emails[1], 'owner', 'Samir Khoury')).insertedId
const owner2Id = (await mk(emails[2], 'owner', 'Lina Azar')).insertedId
await mk(emails[3], 'student', 'St Student')
const base = await listings.findOne({ title: 'Gemmayzeh Single Room' })
delete base._id
const add = async (title, owner, days, extra = {}) => (await listings.insertOne({ ...base, isSeed: false, title, owner, status: 'approved', submittedAt: now, adminFeedback: [], lastConfirmedAt: new Date(Date.now() - days * DAY), createdAt: now, updatedAt: now, ...extra })).insertedId
const warn = await add('ST Warning 40d', ownerId, 40)
const old = await add('ST Auto-hidden 75d', ownerId, 75)
const other = await add('ST Other owner 45d', owner2Id, 45)
const fresh = await add('ST Fresh 5d', ownerId, 5)
const manual = await add('ST Manually hidden 3d', owner2Id, 3, { isHidden: true, hiddenReason: 'Fake photos reported by students', hiddenAt: now })
const suspended = await add('ST Suspended owner 40d', owner2Id, 40, { isHidden: true, hiddenReason: 'owner suspended', hiddenAt: now })
const pending = await add('ST Pending', ownerId, 40, { status: 'pending' })

const login = async (email) => (await (await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PW }) })).json()).token
if (process.argv[2] === 'setup') {
  const res = await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: emails[0], password: PW }) })
  const { token, user } = await res.json()
  console.log(`localStorage.setItem('token','${token}'); localStorage.setItem('user', ${JSON.stringify(JSON.stringify(user))}); 1`)
  await client.close(); process.exit(0)
}
const adminT = await login(emails[0]), ownerT = await login(emails[1]), studentT = await login(emails[3])
const call = async (path, token, method = 'GET', body) => {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) })
  return { status: res.status, body: await res.json().catch(() => null) }
}
// Is this listing in the student search? (walks every page)
async function inSearch(id) {
  for (let page = 1; page < 20; page++) {
    const { body } = await call(`/dorms?limit=50&page=${page}`)
    if (body.dorms.some((dorm) => dorm._id === String(id))) return true
    if (page >= body.pages) return false
  }
  return false
}
const mine = (L) => L.filter((l) => l.title.startsWith('ST '))
try {
  check('no token -> 401', (await call('/admin/listings/stale')).status === 401)
  check('student -> 403', (await call('/admin/listings/stale', studentT)).status === 403)
  const list = await call('/admin/listings/stale?limit=50', adminT)
  const L = mine(list.body.listings)
  const byTitle = Object.fromEntries(L.map((l) => [l.title, l]))
  check('rules in answer', list.body.rules?.staleDays === 30 && list.body.rules?.hideDays === 60)
  check('stale + manually hidden in, fresh/pending/suspended out', L.length === 4 && !byTitle['ST Fresh 5d'] && !byTitle['ST Pending'] && !byTitle['ST Suspended owner 40d'], JSON.stringify(L.map((l) => l.title)))
  check('oldest confirmation first', list.body.listings.findIndex((l) => l.title === 'ST Auto-hidden 75d') < list.body.listings.findIndex((l) => l.title === 'ST Warning 40d'))
  check('days + freshness', byTitle['ST Warning 40d'].daysSinceConfirmed === 40 && byTitle['ST Warning 40d'].freshness === 'warning' && byTitle['ST Auto-hidden 75d'].freshness === 'auto_hidden' && byTitle['ST Manually hidden 3d'].isHidden && byTitle['ST Manually hidden 3d'].hiddenReason, JSON.stringify(byTitle['ST Warning 40d']))
  check('owner name', byTitle['ST Warning 40d'].owner.fullName === 'Samir Khoury')
  check('auto-hidden is out of search, warning is in', !(await inSearch(old)) && (await inSearch(warn)))

  check('remind [] -> 400', (await call('/admin/listings/remind', adminT, 'POST', { listingIds: [] })).status === 400)
  check('remind bad id -> 400', (await call('/admin/listings/remind', adminT, 'POST', { listingIds: ['abc'] })).status === 400)
  check('remind fresh only -> 400', (await call('/admin/listings/remind', adminT, 'POST', { listingIds: [String(fresh)] })).status === 400)
  check('remind 51 -> 400', (await call('/admin/listings/remind', adminT, 'POST', { listingIds: Array(51).fill(String(warn)) })).status === 400)
  const remind = await call('/admin/listings/remind', adminT, 'POST', { listingIds: [warn, old, other, fresh].map(String) })
  check('remind 3 stale of 2 owners -> 2 owners, 3 listings', remind.status === 200 && remind.body.ownersNotified === 2 && remind.body.listings === 3, JSON.stringify(remind.body))
  const ownerNotes = await db.collection('notifications').find({ user: ownerId, type: 'availability_reminder' }).toArray()
  check('owner 1 got ONE reminder naming both', ownerNotes.length === 1 && ownerNotes[0].message.includes('ST Warning 40d') && ownerNotes[0].message.includes('ST Auto-hidden 75d') && !ownerNotes[0].message.includes('Fresh'), JSON.stringify(ownerNotes.map((n) => n.message)))
  const remindLogs = await db.collection('activityLogs').find({ actor: adminId, action: 'owner_reminded' }).toArray()
  check('2 owner_reminded logs', remindLogs.length === 2 && remindLogs.some((l) => l.details.count === 2))

  check('hide without reason -> 400', (await call(`/admin/listings/${warn}/visibility`, adminT, 'PATCH', { isHidden: true })).status === 400)
  check('isHidden not boolean -> 400', (await call(`/admin/listings/${warn}/visibility`, adminT, 'PATCH', { isHidden: 'yes', reason: 'Some reason' })).status === 400)
  check('hide bad id -> 400', (await call('/admin/listings/abc/visibility', adminT, 'PATCH', { isHidden: false })).status === 400)
  check('hide unknown -> 404', (await call('/admin/listings/000000000000000000000000/visibility', adminT, 'PATCH', { isHidden: false })).status === 404)
  check('hide pending -> 400', (await call(`/admin/listings/${pending}/visibility`, adminT, 'PATCH', { isHidden: true, reason: 'Some reason' })).status === 400)
  check('unhide owner-suspended -> 400', (await call(`/admin/listings/${suspended}/visibility`, adminT, 'PATCH', { isHidden: false })).status === 400)
  check('unhide visible -> 400', (await call(`/admin/listings/${warn}/visibility`, adminT, 'PATCH', { isHidden: false })).status === 400)
  const hide = await call(`/admin/listings/${warn}/visibility`, adminT, 'PATCH', { isHidden: true, reason: 'Photos look fake' })
  check('hide -> 200 and out of search', hide.status === 200 && !(await inSearch(warn)))
  check('hidden listing page -> 404 for students', (await call(`/dorms/${warn}`)).status === 404)
  check('hide again -> 400', (await call(`/admin/listings/${warn}/visibility`, adminT, 'PATCH', { isHidden: true, reason: 'Photos look fake' })).status === 400)
  const unhide = await call(`/admin/listings/${manual}/visibility`, adminT, 'PATCH', { isHidden: false })
  const manualDoc = await listings.findOne({ _id: manual })
  check('unhide -> 200, fields removed, back in search', unhide.status === 200 && manualDoc.isHidden === undefined && manualDoc.hiddenReason === undefined && (await inSearch(manual)))
  check('owner notified of hide', (await db.collection('notifications').countDocuments({ user: ownerId, type: 'listing_changed', message: /Photos look fake/ })) === 1)
  const visLogs = await db.collection('activityLogs').find({ actor: adminId, action: { $in: ['listing_hidden', 'listing_unhidden'] } }).toArray()
  check('hide + unhide logged', visLogs.length === 2 && visLogs.some((l) => l.details.reason === 'Photos look fake'))

  const confirm = await call(`/owner/listings/${old}/availability`, ownerT, 'PATCH', { isAvailable: true, availableRooms: 1 })
  check('owner confirms the 75-day listing -> 200', confirm.status === 200, JSON.stringify(confirm.body))
  check('...it is back in search', await inSearch(old))
  const after = mine((await call('/admin/listings/stale?limit=50', adminT)).body.listings)
  check('...and gone from the stale list', !after.some((l) => l.title === 'ST Auto-hidden 75d'), JSON.stringify(after.map((l) => l.title)))
} finally {
  await cleanup()
  console.log(`\n${passed} passed, ${failed} failed`)
  await client.close()
}
