// API tests for screen 35. `node tests/35-reports.test.js clean` only removes the test data; `setup` leaves it for the browser.
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI } from './helpers.js'
const API = API_URL
const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const users = db.collection('users'), listings = db.collection('listings'), reports = db.collection('reports')
const now = new Date(), DAY = 86400000, PW = 'RepTest2026x', hash = await bcrypt.hash(PW, 10)
const people = [
  ['rp.admin', 'admin', 'Rp Admin'], ['rp.admin2', 'admin', 'Other Admin'], ['rp.owner', 'owner', 'Fadi Mansour'],
  ['rp.r1', 'student', 'Reporter One'], ['rp.r2', 'student', 'Reporter Two'], ['rp.r3', 'student', 'Reporter Three'], ['rp.target', 'student', 'Tony Spammer'],
]
const emails = people.map(([name]) => `${name}@unistay.test`)
let passed = 0, failed = 0
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : extra}`) }
async function cleanup() {
  const ids = (await users.find({ email: { $in: emails } }).toArray()).map((u) => u._id)
  const lids = (await listings.find({ owner: { $in: ids } }).toArray()).map((l) => l._id)
  const rids = (await reports.find({ reporter: { $in: ids } }).toArray()).map((r) => r._id)
  await reports.deleteMany({ _id: { $in: rids } })
  await listings.deleteMany({ _id: { $in: lids } })
  await db.collection('notifications').deleteMany({ user: { $in: ids } })
  await db.collection('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: [...lids, ...ids, ...rids] } }] })
  await users.deleteMany({ _id: { $in: ids } })
}
await cleanup()
if (process.argv[2] === 'clean') { await client.close(); process.exit(0) }

const id = {}
for (const [index, [name, role, fullName]] of people.entries()) {
  id[name] = (await users.insertOne({ fullName, email: `${name}@unistay.test`, phone: `7100007${index}`, passwordHash: hash, role, status: 'active', gender: 'male', ...(role === 'owner' && { ownerProfile: { isVerified: false } }), createdAt: now, updatedAt: now })).insertedId
}
const base = await listings.findOne({ title: 'Gemmayzeh Single Room' })
delete base._id
const addListing = async (title) => (await listings.insertOne({ ...base, isSeed: false, title, owner: id['rp.owner'], status: 'approved', adminFeedback: [], lastConfirmedAt: now, createdAt: now, updatedAt: now })).insertedId
const l1 = await addListing('RP Fake Studio'), l2 = await addListing('RP Unsafe Room')
const addReport = async (reporter, targetType, targetId, reason, days, extra = {}) => (await reports.insertOne({
  reporter: id[reporter], targetType, targetId, reason, details: `Details for ${reason}`, priority: 'medium', status: 'open', handledBy: null,
  createdAt: new Date(Date.now() - days * DAY - 3650 * DAY), updatedAt: now, ...extra, // 10 years old, so they come first
})).insertedId
const repL1a = await addReport('rp.r1', 'listing', l1, 'fake_listing', 5)
const repL1b = await addReport('rp.r2', 'listing', l1, 'scam', 4)
await addReport('rp.r3', 'listing', l1, 'wrong_price', 30, { status: 'resolved', resolution: { action: 'none', note: 'old', resolvedAt: new Date(Date.now() - 20 * DAY) } })
const repUser = await addReport('rp.r1', 'user', id['rp.target'], 'spam', 3)
const repL2 = await addReport('rp.r3', 'listing', l2, 'unsafe', 2)
const repAdmin = await addReport('rp.r2', 'user', id['rp.admin2'], 'harassment', 1)
const repGone = await addReport('rp.r3', 'listing', new mongodb.ObjectId(), 'other', 0)

const login = async (email) => (await (await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PW }) })).json())
if (process.argv[2] === 'setup') {
  const { token, user } = await login(emails[0])
  console.log(`localStorage.setItem('token','${token}'); localStorage.setItem('user', ${JSON.stringify(JSON.stringify(user))}); 1`)
  await client.close(); process.exit(0)
}
const adminT = (await login(emails[0])).token, studentT = (await login('rp.r1@unistay.test')).token
const call = async (path, token, method = 'GET', body) => {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) })
  return { status: res.status, body: await res.json().catch(() => null) }
}
const patch = (reportId, body) => call(`/admin/reports/${reportId}`, adminT, 'PATCH', body)
const notesOf = (userKey) => db.collection('notifications').find({ user: id[userKey] }).toArray()
try {
  check('no token -> 401', (await call('/admin/reports')).status === 401)
  check('student -> 403', (await call('/admin/reports', studentT)).status === 403)
  check('bad status filter -> 400', (await call('/admin/reports?status=closed', adminT)).status === 400)
  const open = await call('/admin/reports?limit=50', adminT)
  const firstSix = open.body.reports.slice(0, 6).map((r) => String(r._id))
  check('default = open, oldest first', open.status === 200 && firstSix[0] === String(repL1a) && firstSix[1] === String(repL1b) && firstSix[5] === String(repGone), JSON.stringify(firstSix))
  const row = open.body.reports[0]
  check('row: reporter, target name, 3 reports on target', row.reporter.fullName === 'Reporter One' && row.target.name === 'RP Fake Studio' && row.target.owner.fullName === 'Fadi Mansour' && row.reportsOnTarget === 3, JSON.stringify(row))
  check('deleted target is marked', open.body.reports.find((r) => String(r._id) === String(repGone)).target.isDeleted === true)
  const userOnly = await call('/admin/reports?targetType=user&limit=50', adminT)
  check('filter targetType=user', userOnly.body.reports.every((r) => r.targetType === 'user') && userOnly.body.reports.some((r) => String(r._id) === String(repUser)))
  const resolved = await call('/admin/reports?status=resolved&limit=50', adminT)
  check('status=resolved tab', resolved.body.reports.every((r) => r.status === 'resolved') && resolved.body.reports.some((r) => r.target.name === 'RP Fake Studio'))

  const details = await call(`/admin/reports/${repL1a}`, adminT)
  check('details: 2 other reports, 1 still open', details.status === 200 && details.body.otherReports === 2 && details.body.openOtherReports === 1 && details.body.details === 'Details for fake_listing', JSON.stringify(details.body).slice(0, 200))
  check('details bad id -> 400', (await call('/admin/reports/abc', adminT)).status === 400)
  check('details unknown -> 404', (await call('/admin/reports/000000000000000000000000', adminT)).status === 404)

  check('bad status -> 400', (await patch(repL1a, { status: 'closed' })).status === 400)
  check('warn without note -> 400', (await patch(repL1a, { status: 'resolved', action: 'warn' })).status === 400)
  check('dismiss with an action -> 400', (await patch(repL1a, { status: 'dismissed', action: 'warn', note: 'Some warning' })).status === 400)
  check('hide_listing on a user -> 400', (await patch(repUser, { status: 'resolved', action: 'hide_listing', note: 'Hide it now' })).status === 400)
  const suspendAdmin = await patch(repAdmin, { status: 'resolved', action: 'suspend_user', note: 'Harassing students' })
  check('suspend an admin -> 403, report stays open', suspendAdmin.status === 403 && (await reports.findOne({ _id: repAdmin })).status === 'open')
  check('action on a deleted target -> 400', (await patch(repGone, { status: 'resolved', action: 'warn', note: 'Some warning' })).status === 400)

  const warn = await patch(repL1a, { status: 'resolved', action: 'warn', note: 'Please use real photos of this room.' })
  check('warn -> 200, closes both open reports', warn.status === 200 && warn.body.reportsClosed === 2, JSON.stringify(warn.body))
  const [a, b] = await Promise.all([reports.findOne({ _id: repL1a }), reports.findOne({ _id: repL1b })])
  check('...same decision saved on both', a.status === 'resolved' && b.status === 'resolved' && b.resolution.action === 'warn' && String(b.handledBy) === String(id['rp.admin']))
  const ownerNotes = await notesOf('rp.owner')
  check('...owner got the warning', ownerNotes.length === 1 && ownerNotes[0].message === 'Please use real photos of this room.' && ownerNotes[0].title.includes('RP Fake Studio'))
  const [r1Notes, r2Notes] = await Promise.all([notesOf('rp.r1'), notesOf('rp.r2')])
  check('...both reporters told once, without the action', r1Notes.length === 1 && r2Notes.length === 1 && r1Notes[0].title === 'Your report was reviewed' && !r1Notes[0].message.includes('photos'))
  const log = await db.collection('activityLogs').findOne({ actor: id['rp.admin'], action: 'report_resolved' })
  check('...logged with reports: 2', log && log.details.reports === 2 && log.details.action === 'warn' && log.targetType === 'report')
  check('decide again -> 400', (await patch(repL1b, { status: 'dismissed' })).status === 400)

  const hide = await patch(repL2, { status: 'resolved', action: 'hide_listing', note: 'Broken balcony railing, unsafe.' })
  const l2Doc = await listings.findOne({ _id: l2 })
  check('hide_listing -> listing hidden with the note', hide.status === 200 && l2Doc.isHidden === true && l2Doc.hiddenReason === 'Broken balcony railing, unsafe.')
  check('...listing_hidden logged', await db.collection('activityLogs').countDocuments({ actor: id['rp.admin'], action: 'listing_hidden', targetId: l2 }) === 1)

  const suspend = await patch(repUser, { status: 'resolved', action: 'suspend_user', note: 'Sending spam to many owners.' })
  const target = await users.findOne({ _id: id['rp.target'] })
  check('suspend_user -> user suspended with reason', suspend.status === 200 && target.status === 'suspended' && target.suspendedReason === 'Sending spam to many owners.')
  check('...user_suspended logged', await db.collection('activityLogs').countDocuments({ actor: id['rp.admin'], action: 'user_suspended', targetId: id['rp.target'] }) === 1)

  const dismiss = await patch(repGone, { status: 'dismissed', note: 'Listing was deleted' })
  check('dismiss a deleted target -> 200', dismiss.status === 200 && (await reports.findOne({ _id: repGone })).resolution.action === 'none')
  const r3Notes = await notesOf('rp.r3')
  check('...reporter told "did not find a problem"', r3Notes.some((n) => n.message.includes('did not find a problem')))
  check('seed reports untouched', await reports.countDocuments({ isSeed: true, status: 'open' }) === 4)
} finally {
  await cleanup()
  console.log(`\n${passed} passed, ${failed} failed`)
  await client.close()
}
