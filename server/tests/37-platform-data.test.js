// API tests for screen 37. `node tests/37-platform-data.test.js clean` only removes the test data.
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI } from './helpers.js'
const API = API_URL
const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const users = db.collection('users'), universities = db.collection('universities'), campuses = db.collection('campuses'), listings = db.collection('listings')
const now = new Date(), PW = 'UniTest2026x', hash = await bcrypt.hash(PW, 10)
const emails = ['un.admin@unistay.test', 'un.student@unistay.test', 'un.owner@unistay.test']
let passed = 0, failed = 0
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : extra}`) }
async function cleanup() {
  const ids = (await users.find({ email: { $in: emails } }).toArray()).map((u) => u._id)
  const uniIds = (await universities.find({ name: /^Test University/i }).toArray()).map((u) => u._id)
  const campusIds = (await campuses.find({ university: { $in: uniIds } }).toArray()).map((c) => c._id)
  await listings.deleteMany({ owner: { $in: ids } })
  await campuses.deleteMany({ _id: { $in: campusIds } })
  await universities.deleteMany({ _id: { $in: uniIds } })
  await db.collection('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: [...uniIds, ...campusIds] } }] })
  await users.deleteMany({ _id: { $in: ids } })
}
await cleanup()
if (process.argv[2] === 'clean') { await client.close(); process.exit(0) }

const adminId = (await users.insertOne({ fullName: 'Un Admin', email: emails[0], phone: '71000051', passwordHash: hash, role: 'admin', status: 'active', gender: 'male', createdAt: now, updatedAt: now })).insertedId
await users.insertOne({ fullName: 'Un Student', email: emails[1], phone: '71000052', passwordHash: hash, role: 'student', status: 'active', gender: 'male', createdAt: now, updatedAt: now })
const ownerId = (await users.insertOne({ fullName: 'Un Owner', email: emails[2], phone: '71000053', passwordHash: hash, role: 'owner', status: 'active', gender: 'male', ownerProfile: { isVerified: false }, createdAt: now, updatedAt: now })).insertedId

const login = async (email) => (await (await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PW }) })).json()).token
const adminT = await login(emails[0]), studentT = await login(emails[1])
const call = async (path, token, method = 'GET', body) => {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) })
  return { status: res.status, body: await res.json().catch(() => null) }
}
const publicHas = async (campusId) => (await call('/universities')).body.some((row) => String(row._id) === String(campusId))
try {
  check('no token -> 401', (await call('/admin/universities')).status === 401)
  check('student -> 403', (await call('/admin/universities', studentT)).status === 403)
  const list = await call('/admin/universities', adminT)
  const liu = list.body.find((u) => u.shortName === 'LIU')
  check('list: universities with campuses + counts', list.status === 200 && liu.campuses.length === 3 && typeof liu.campuses[0].studentsCount === 'number' && liu.campuses.some((c) => c.listingsCount > 0), JSON.stringify(liu?.campuses?.[0]))

  check('bad short name -> 400', (await call('/admin/universities', adminT, 'POST', { name: 'Test University One', shortName: 'T1!' })).status === 400)
  check('same name as LIU (other case) -> 409', (await call('/admin/universities', adminT, 'POST', { name: 'lebanese international university', shortName: 'TUX' })).status === 409)
  check('same short name (lowercase) -> 409', (await call('/admin/universities', adminT, 'POST', { name: 'Test University Two', shortName: 'liu' })).status === 409)
  const created = await call('/admin/universities', adminT, 'POST', { name: 'Test University One', shortName: 'tuo' })
  const uniId = created.body?._id
  check('create -> 201, short name upper-cased, active', created.status === 201 && created.body.shortName === 'TUO' && created.body.isActive === true, JSON.stringify(created.body))

  check('campus lat outside Lebanon -> 400', (await call(`/admin/universities/${uniId}/campuses`, adminT, 'POST', { name: 'Main Campus', city: 'Beirut', lat: 48.85, lng: 2.35 })).status === 400)
  check('campus lat/lng swapped -> 400', (await call(`/admin/universities/${uniId}/campuses`, adminT, 'POST', { name: 'Main Campus', city: 'Beirut', lat: 35.5, lng: 33.9 })).status === 400)
  check('campus for unknown university -> 404', (await call('/admin/universities/000000000000000000000000/campuses', adminT, 'POST', { name: 'Main Campus', city: 'Beirut', lat: 33.89, lng: 35.5 })).status === 404)
  const campus = await call(`/admin/universities/${uniId}/campuses`, adminT, 'POST', { name: 'Main Campus', city: 'Beirut', lat: 33.89, lng: 35.5 })
  const campusId = campus.body?._id
  check('create campus -> 201', campus.status === 201 && campus.body.location.lat === 33.89)
  check('same campus name (other case) -> 409', (await call(`/admin/universities/${uniId}/campuses`, adminT, 'POST', { name: 'main campus', city: 'Beirut', lat: 33.88, lng: 35.49 })).status === 409)
  check('new campus is in the public list', await publicHas(campusId))

  // A student and a listing point to it, for the counts
  await users.updateOne({ email: emails[1] }, { $set: { studentProfile: { campus: new mongodb.ObjectId(campusId) } } })
  const base = await listings.findOne({ title: 'Gemmayzeh Single Room' })
  delete base._id
  await listings.insertOne({ ...base, isSeed: false, title: 'UN Test listing', owner: ownerId, nearbyCampuses: [{ campus: new mongodb.ObjectId(campusId), distanceKm: 1 }], adminFeedback: [], createdAt: now, updatedAt: now })
  const counted = (await call('/admin/universities', adminT)).body.find((u) => String(u._id) === String(uniId)).campuses[0]
  check('counts: 1 student, 1 listing', counted.studentsCount === 1 && counted.listingsCount === 1, JSON.stringify(counted))

  check('update campus without isActive -> 400', (await call(`/admin/campuses/${campusId}`, adminT, 'PUT', { name: 'Main Campus', city: 'Beirut', lat: 33.89, lng: 35.5 })).status === 400)
  check('update unknown campus -> 404', (await call('/admin/campuses/000000000000000000000000', adminT, 'PUT', { name: 'Main Campus', city: 'Beirut', lat: 33.89, lng: 35.5, isActive: true })).status === 404)
  const off = await call(`/admin/campuses/${campusId}`, adminT, 'PUT', { name: 'Main Campus', city: 'Beirut', lat: 33.9, lng: 35.51, isActive: false })
  check('deactivate campus -> 200, gone from public list, student still points to it', off.status === 200 && !(await publicHas(campusId)) && (await users.countDocuments({ 'studentProfile.campus': new mongodb.ObjectId(campusId) })) === 1)
  await call(`/admin/campuses/${campusId}`, adminT, 'PUT', { name: 'Main Campus', city: 'Beirut', lat: 33.9, lng: 35.51, isActive: true })
  check('reactivate campus -> back in public list', await publicHas(campusId))

  check('rename to LAU name -> 409', (await call(`/admin/universities/${uniId}`, adminT, 'PUT', { name: 'Lebanese American University', shortName: 'TUO', isActive: true })).status === 409)
  check('update unknown university -> 404', (await call('/admin/universities/000000000000000000000000', adminT, 'PUT', { name: 'Test University One', shortName: 'TUO', isActive: true })).status === 404)
  const uniOff = await call(`/admin/universities/${uniId}`, adminT, 'PUT', { name: 'Test University One', shortName: 'TUO', isActive: false })
  check('deactivate university -> its campuses leave the public list', uniOff.status === 200 && !(await publicHas(campusId)))
  check('...the admin still sees it', (await call('/admin/universities', adminT)).body.some((u) => String(u._id) === String(uniId) && u.isActive === false))
  check('no DELETE route -> 404', (await call(`/admin/universities/${uniId}`, adminT, 'DELETE')).status === 404)
  const logs = await db.collection('activityLogs').find({ actor: adminId }).toArray()
  check('logged: 2 created, 3 updated (the refused rename is not logged), with the change', logs.filter((l) => l.action === 'university_created').length === 2 && logs.filter((l) => l.action === 'university_updated').length === 3 && logs.some((l) => l.details.change === 'deactivated'), JSON.stringify(logs.map((l) => [l.action, l.details])))
} finally {
  await cleanup()
  console.log(`\n${passed} passed, ${failed} failed`)
  await client.close()
}
