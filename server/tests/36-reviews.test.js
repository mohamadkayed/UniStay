// API tests for screen 36. `node tests/36-reviews.test.js clean` only removes the test data; `setup` leaves it for the browser.
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI } from './helpers.js'
const API = API_URL
const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const users = db.collection('users'), listings = db.collection('listings'), reviews = db.collection('reviews')
const now = new Date(), DAY = 86400000, PW = 'RevTest2026x', hash = await bcrypt.hash(PW, 10)
const people = [['rv.admin', 'admin', 'Rv Admin'], ['rv.owner', 'owner', 'Joelle Haddad'], ['rv.s1', 'student', 'Maya Saad'], ['rv.s2', 'student', 'Karim Daher'], ['rv.s3', 'student', 'Lea Nassar']]
const emails = people.map(([name]) => `${name}@unistay.test`)
let passed = 0, failed = 0
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : extra}`) }
async function cleanup() {
  const ids = (await users.find({ email: { $in: emails } }).toArray()).map((u) => u._id)
  const lids = (await listings.find({ owner: { $in: ids } }).toArray()).map((l) => l._id)
  const rids = (await reviews.find({ listing: { $in: lids } }).toArray()).map((r) => r._id)
  await reviews.deleteMany({ _id: { $in: rids } })
  await listings.deleteMany({ _id: { $in: lids } })
  await db.collection('notifications').deleteMany({ user: { $in: ids } })
  await db.collection('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: [...lids, ...ids, ...rids] } }] })
  await users.deleteMany({ _id: { $in: ids } })
}
await cleanup()
if (process.argv[2] === 'clean') { await client.close(); process.exit(0) }

const id = {}
for (const [index, [name, role, fullName]] of people.entries()) {
  id[name] = (await users.insertOne({ fullName, email: `${name}@unistay.test`, phone: `7100006${index}`, passwordHash: hash, role, status: 'active', gender: 'female', ...(role === 'owner' && { ownerProfile: { isVerified: true } }), createdAt: now, updatedAt: now })).insertedId
}
const base = await listings.findOne({ title: 'Gemmayzeh Single Room' })
delete base._id
const listingId = (await listings.insertOne({ ...base, isSeed: false, title: 'RV Achrafieh Studio', owner: id['rv.owner'], status: 'approved', adminFeedback: [], lastConfirmedAt: now, createdAt: now, updatedAt: now })).insertedId
const addReview = async (student, overall, comment, days, extra = {}) => (await reviews.insertOne({
  listing: listingId, student: id[student], inquiry: new mongodb.ObjectId(), ratings: { cleanliness: overall }, overall, comment, status: 'visible', createdAt: new Date(Date.now() - days * DAY), updatedAt: now, ...extra,
})).insertedId
const good = await addReview('rv.s1', 5, 'Clean, quiet and close to LIU. The owner answers fast.', 3, { ownerReply: { text: 'Thank you Maya, happy you liked it!', createdAt: now } })
const bad = await addReview('rv.s2', 1, 'The owner is a liar, call him at 03 123 456 and tell him.', 2)
const mid = await addReview('rv.s3', 2, 'Generator was off a lot in winter.', 1)
// The ready copy on the listing, as createReview would have left it
await listings.updateOne({ _id: listingId }, { $set: { ratingAvg: 2.7, reviewCount: 3 } })

const login = async (email) => (await (await fetch(`${API}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PW }) })).json())
if (process.argv[2] === 'setup') { console.log('setup done'); await client.close(); process.exit(0) }
const adminT = (await login(emails[0])).token, ownerT = (await login(emails[1])).token, studentT = (await login(emails[2])).token
const call = async (path, token, method = 'GET', body) => {
  const res = await fetch(API + path, { method, headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) }, body: body && JSON.stringify(body) })
  return { status: res.status, body: await res.json().catch(() => null) }
}
const mine = `listingId=${listingId}`
const listingDoc = () => listings.findOne({ _id: listingId })
try {
  check('no token -> 401', (await call('/admin/reviews')).status === 401)
  check('student -> 403', (await call('/admin/reviews', studentT)).status === 403)
  check('maxRating=6 -> 400', (await call('/admin/reviews?maxRating=6', adminT)).status === 400)
  check('bad visibility -> 400', (await call('/admin/reviews?visibility=gone', adminT)).status === 400)
  check('bad listingId -> 400', (await call('/admin/reviews?listingId=abc', adminT)).status === 400)
  const list = await call(`/admin/reviews?${mine}`, adminT)
  const L = list.body.reviews
  check('listing filter, newest first', list.status === 200 && L.length === 3 && String(L[0]._id) === String(mid) && String(L[2]._id) === String(good), JSON.stringify(L?.map((r) => r.comment)))
  check('fields: full student name, listing title, owner reply', L[2].student.fullName === 'Maya Saad' && L[2].listing.title === 'RV Achrafieh Studio' && L[2].ownerReply.text.startsWith('Thank you'))
  check('listingOptions has the listing', list.body.listingOptions.some((item) => String(item._id) === String(listingId)))
  const low = await call(`/admin/reviews?${mine}&maxRating=2`, adminT)
  check('maxRating=2 -> only 1 and 2 stars', low.body.reviews.length === 2 && low.body.reviews.every((r) => r.overall <= 2))

  check('hide without reason -> 400', (await call(`/admin/reviews/${bad}/visibility`, adminT, 'PATCH', { isHidden: true })).status === 400)
  check('hide unknown -> 404', (await call('/admin/reviews/000000000000000000000000/visibility', adminT, 'PATCH', { isHidden: true, reason: 'Personal info' })).status === 404)
  check('restore a visible one -> 400', (await call(`/admin/reviews/${bad}/visibility`, adminT, 'PATCH', { isHidden: false })).status === 400)
  const hide = await call(`/admin/reviews/${bad}/visibility`, adminT, 'PATCH', { isHidden: true, reason: 'Personal info: it shares a phone number.' })
  const afterHide = await listingDoc()
  check('hide -> 200, rating recalculated (5+2)/2 = 3.5, count 2', hide.status === 200 && afterHide.ratingAvg === 3.5 && afterHide.reviewCount === 2, JSON.stringify([afterHide.ratingAvg, afterHide.reviewCount]))
  check('hide again -> 400', (await call(`/admin/reviews/${bad}/visibility`, adminT, 'PATCH', { isHidden: true, reason: 'Personal info again' })).status === 400)
  const pub = await call(`/dorms/${listingId}/reviews`)
  check('public reviews skip it, average 3.5', pub.status === 200 && pub.body.reviews.length === 2 && !pub.body.reviews.some((r) => String(r._id) === String(bad)) && pub.body.averages.average === 3.5, JSON.stringify(pub.body.averages))
  const dorm = await call(`/dorms/${listingId}`)
  check('dorm page rating 3.5', dorm.body.ratingAvg === 3.5, JSON.stringify(dorm.body.ratingAvg))
  const owner = await call('/owner/reviews', ownerT)
  check('owner reviews page skips it too', owner.status === 200 && !JSON.stringify(owner.body).includes('liar'), JSON.stringify(owner.body).slice(0, 200))
  const hiddenList = await call(`/admin/reviews?${mine}&visibility=hidden`, adminT)
  check('admin "hidden" filter shows it with the reason', hiddenList.body.reviews.length === 1 && hiddenList.body.reviews[0].hiddenReason === 'Personal info: it shares a phone number.')
  const note = await db.collection('notifications').findOne({ user: id['rv.s2'] })
  check('student told, with the reason', note?.title === 'Your review was hidden' && note.message.includes('phone number'))
  check('review_hidden logged', await db.collection('activityLogs').countDocuments({ actor: id['rv.admin'], action: 'review_hidden', targetId: bad }) === 1)

  const restore = await call(`/admin/reviews/${bad}/visibility`, adminT, 'PATCH', { isHidden: false })
  const afterRestore = await listingDoc(), badDoc = await reviews.findOne({ _id: bad })
  check('restore -> 200, rating back to 2.7 / 3, reason removed', restore.status === 200 && afterRestore.ratingAvg === 2.7 && afterRestore.reviewCount === 3 && badDoc.hiddenReason === undefined, JSON.stringify([afterRestore.ratingAvg, afterRestore.reviewCount]))
  check('review_restored logged', await db.collection('activityLogs').countDocuments({ actor: id['rv.admin'], action: 'review_restored', targetId: bad }) === 1)
} finally {
  await cleanup()
  console.log(`\n${passed} passed, ${failed} failed`)
  await client.close()
}
