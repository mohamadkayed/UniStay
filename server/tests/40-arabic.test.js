// Tests the Arabic answers: Accept-Language: ar translates messages, field errors and notifications; English stays the same.
// Temporary data is removed at the end. `node tests/40-arabic.test.js clean` only removes the data.
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { ARABIC_ERRORS } from '../src/utils/arabicErrors.js'
import { ARABIC_NOTIFICATIONS } from '../src/utils/arabicNotifications.js'
import { ARABIC_RULES } from '../src/utils/arabicRules.js'
import { toArabic, translateBody } from '../src/utils/translate.js'
import { API_URL, DB_NAME, MONGO_URI } from './helpers.js'

const client = await new mongodb.MongoClient(MONGO_URI).connect()
const col = (name) => client.db(DB_NAME).collection(name)
const EMAIL = 'ar.student@unistay.test', PW = 'Arabic2026x'
let passed = 0, failed = 0
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : extra}`) }
const hasArabic = (text) => /[؀-ۿ]/.test(text || '')

// One request with a language (and optional token / mobile header). Resolves to { status, body }.
async function call(path, { language, token, method = 'GET', body, mobile } = {}) {
  const headers = { 'Content-Type': 'application/json' }
  if (language) headers['Accept-Language'] = language
  if (token) headers.Authorization = `Bearer ${token}`
  if (mobile) headers['X-Client'] = 'mobile'
  const res = await fetch(API_URL + path, { method, headers, body: body && JSON.stringify(body) })
  return { status: res.status, body: await res.json().catch(() => null) }
}

async function cleanup() {
  const user = await col('users').findOne({ email: EMAIL })
  if (!user) return
  await col('notifications').deleteMany({ user: user._id })
  await col('users').deleteOne({ _id: user._id })
}
await cleanup()
if (process.argv[2] === 'clean') { await client.close(); process.exit(0) }

const now = new Date()
const userId = (await col('users').insertOne({ fullName: 'Ar Student', email: EMAIL, phone: '71000040', passwordHash: await bcrypt.hash(PW, 10), role: 'student', status: 'active', gender: 'female', createdAt: now, updatedAt: now })).insertedId
await col('notifications').insertOne({ user: userId, type: 'inquiry_reply', title: 'Your request was accepted', message: 'You can now see the owner\'s phone number.', link: '/student/requests', isRead: false, createdAt: now, updatedAt: now })

try {
  // The dictionaries themselves
  const all = { ...ARABIC_RULES, ...ARABIC_ERRORS, ...ARABIC_NOTIFICATIONS }
  const badGaps = Object.entries(all).filter(([english, arabic]) => (english.match(/\{\d+\}/g) || []).some((gap) => !arabic.includes(gap)))
  check('every {0} gap of a message is also in its Arabic', badGaps.length === 0, JSON.stringify(badGaps.slice(0, 3)))
  check('every Arabic text is really Arabic (or a value like UniStay)', Object.values(all).every((text) => hasArabic(text) || /UniStay/.test(text)))

  // toArabic
  check('exact message -> Arabic', toArabic('Invalid email or password') === ARABIC_ERRORS['Invalid email or password'])
  check('message with a value -> Arabic, and the value is translated too', toArabic('This listing is pending, so it can\'t be changed.') === 'هذا الإعلان قيد المراجعة، لذا لا يمكن تغييره.', toArabic('This listing is pending, so it can\'t be changed.'))
  check('a name inside a message stays as written', toArabic('New message from Rana Haddad') === 'رسالة جديدة من Rana Haddad')
  check('unknown text stays English', toArabic('A sentence nobody wrote') === 'A sentence nobody wrote')
  check('not a string -> returned as it is', toArabic(undefined) === undefined && toArabic(5) === 5)
  const body = translateBody({ message: 'Please check the highlighted fields.', errors: { email: 'Enter a valid email' }, count: 3 })
  check('translateBody: message, errors and other fields', hasArabic(body.message) && hasArabic(body.errors.email) && body.count === 3)
  check('translateBody: lists and null are left alone', Array.isArray(translateBody([1])) && translateBody(null) === null)

  // Through the API
  const wrongAr = await call('/auth/login', { language: 'ar', method: 'POST', body: { email: EMAIL, password: 'Wrong1234' } })
  check('wrong password in Arabic -> 401, Arabic message', wrongAr.status === 401 && wrongAr.body.message === ARABIC_ERRORS['Invalid email or password'], JSON.stringify(wrongAr.body))
  const wrongEn = await call('/auth/login', { method: 'POST', body: { email: EMAIL, password: 'Wrong1234' } })
  check('without Accept-Language -> English, as before', wrongEn.body.message === 'Invalid email or password')
  check('Accept-Language: en -> English', (await call('/auth/login', { language: 'en', method: 'POST', body: { email: EMAIL, password: 'Wrong1234' } })).body.message === 'Invalid email or password')
  check('Accept-Language: ar-LB,ar;q=0.9 -> Arabic', hasArabic((await call('/auth/login', { language: 'ar-LB,ar;q=0.9', method: 'POST', body: { email: EMAIL, password: 'Wrong1234' } })).body.message))

  const invalid = await call('/auth/register', { language: 'ar', method: 'POST', body: { email: 'not-an-email' } })
  check('validation 400: message and every field error in Arabic', invalid.status === 400 && hasArabic(invalid.body.message) && Object.values(invalid.body.errors).every(hasArabic), JSON.stringify(invalid.body))
  check('validation 400: field names stay English (the code reads them)', 'email' in invalid.body.errors && 'password' in invalid.body.errors)
  check('unknown route in Arabic -> 404, Arabic message', hasArabic((await call('/nothing-here', { language: 'ar' })).body?.message))
  check('no token in Arabic -> 401, Arabic message', hasArabic((await call('/notifications', { language: 'ar' })).body?.message))

  const token = (await call('/auth/login', { method: 'POST', body: { email: EMAIL, password: PW } })).body.token
  const list = await call('/notifications', { language: 'ar', token })
  const note = list.body.notifications?.[0]
  check('notifications are translated when read', note?.title === 'تم قبول طلبك' && hasArabic(note?.message), JSON.stringify(note))
  check('notifications keep their other fields', note?.type === 'inquiry_reply' && note?.link === '/student/requests' && typeof list.body.unreadCount === 'number')
  check('notifications are still English in the database', (await col('notifications').findOne({ user: userId })).title === 'Your request was accepted')
  check('notifications in English when asked in English', (await call('/notifications', { token })).body.notifications[0].title === 'Your request was accepted')
  const marked = await call(`/notifications/${note._id}/read`, { language: 'ar', token, method: 'PATCH' })
  check('mark one as read: the returned notification is in Arabic', marked.status === 200 && marked.body.title === 'تم قبول طلبك' && marked.body.isRead === true, JSON.stringify(marked.body))
  check('mark all as read: Arabic message', hasArabic((await call('/notifications/read-all', { language: 'ar', token, method: 'PATCH' })).body.message))

  const mobile = await call('/notifications', { language: 'ar', token, mobile: true })
  check('mobile + Arabic: the mobile shape, with Arabic inside', mobile.body.success === true && mobile.body.data.items[0].title === 'تم قبول طلبك', JSON.stringify(mobile.body).slice(0, 200))
  const mobileError = await call('/auth/login', { language: 'ar', method: 'POST', mobile: true, body: { email: EMAIL, password: 'Wrong1234' } })
  check('mobile + Arabic error: success false, Arabic message', mobileError.body.success === false && hasArabic(mobileError.body.message))
} finally {
  await cleanup()
  console.log(`\n${passed} passed, ${failed} failed`)
  await client.close()
}
