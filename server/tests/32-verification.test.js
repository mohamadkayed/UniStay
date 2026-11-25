// Tests screen 32's API with temporary accounts (removed at the end, with their files).
import { readdirSync, unlinkSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI, SERVER_URL } from './helpers.js'

const base = API_URL
// The private folder, as a normal path (not a file:// URL), so the file names can be joined to it
const DIR = fileURLToPath(new URL('../uploads/verification', import.meta.url))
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
  let json = {}
  try { json = JSON.parse(text) } catch { /* a file, not JSON */ }
  return { status: res.status, json, text, headers: res.headers }
}
// Sends a file as multipart/form-data, like the browser's upload input
const upload = async (token, bytes, name, type) => {
  const form = new FormData()
  form.append('document', new Blob([bytes], { type }), name)
  const res = await fetch(`${base}/owner/verification`, { method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: form })
  return { status: res.status, json: await res.json() }
}
const PDF = '%PDF-1.4\n1 0 obj << >> endobj\ntrailer << >>\n%%EOF\n'
const filesBefore = new Set(readdirSync(DIR))

const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const now = new Date()
const hash = await bcrypt.hash('VerifyCheck2026x', 10)
const make = async (email, role, extra = {}) => (await db.collection('users').insertOne({ fullName: `VC ${role}`, email, phone: '71000012', passwordHash: hash, role, status: 'active', gender: 'male', createdAt: now, updatedAt: now, verifyTest: true, ...extra })).insertedId
const adminId = await make('vc.admin@unistay.test', 'admin')
const ownerId = await make('vc.owner@unistay.test', 'owner', { ownerProfile: { isVerified: false } })
const studentId = await make('vc.student@unistay.test', 'student', { studentProfile: {} })
const login = async (email) => (await call('POST', '/auth/login', null, { email, password: 'VerifyCheck2026x' })).json.token

try {
  const admin = await login('vc.admin@unistay.test')
  const owner = await login('vc.owner@unistay.test')
  const student = await login('vc.student@unistay.test')

  console.log('--- Owner: POST /api/owner/verification')
  check('status starts as unverified', (await call('GET', '/owner/verification', owner)).json.status, 'unverified')
  check('no file → 400', (await upload(owner, '', '', 'application/pdf').catch(() => ({ status: 0 }))).status === 400 || (await fetch(`${base}/owner/verification`, { method: 'POST', headers: { Authorization: `Bearer ${owner}` } })).status === 400, true)
  check('a .txt → 400', (await upload(owner, 'hello', 'notes.txt', 'text/plain')).status, 400)
  const fake = await upload(owner, 'MZ this is an exe', 'deed.pdf', 'application/pdf')
  check('an .exe renamed to .pdf → 400 (magic bytes)', [fake.status, fake.json.message], [400, 'This file is not a real PDF, JPG or PNG.'])
  check('too big (6 MB) → 400', (await upload(owner, new Uint8Array(6 * 1024 * 1024), 'big.pdf', 'application/pdf')).status, 400)
  check('student cannot send one → 403', (await upload(student, PDF, 'deed.pdf', 'application/pdf')).status, 403)
  const sent = await upload(owner, PDF, 'My property deed.pdf', 'application/pdf')
  check('real PDF → 201, pending', [sent.status, sent.json.status, sent.json.documentName], [201, 'pending', 'My property deed.pdf'])
  check('again while pending → 409', (await upload(owner, PDF, 'again.pdf', 'application/pdf')).status, 409)
  check('admins were notified', await db.collection('notifications').countDocuments({ user: adminId, title: 'Owner verification request' }), 1)
  const newFiles = readdirSync(DIR).filter((name) => !filesBefore.has(name))
  check('only 1 file kept on disk (refused ones deleted)', newFiles.length, 1)
  check('the file is not public', (await fetch(`${SERVER_URL}/uploads/verification/${newFiles[0]}`)).status, 404)

  console.log('--- Admin: list + document')
  const list = await call('GET', '/admin/verifications', admin)
  const mine = list.json.requests.find((request) => request.owner._id === String(ownerId))
  check('list: pending, oldest first, with owner + counts', [list.status, Boolean(mine), mine?.listingsCount, mine?.documentName], [200, true, 0, 'My property deed.pdf'])
  check('oldest first', list.json.requests.map((request) => request.submittedAt).every((date, index, all) => index === 0 || all[index - 1] <= date), true)
  check('list → 403 for the owner', (await call('GET', '/admin/verifications', owner)).status, 403)
  const doc = await call('GET', `/admin/verifications/${ownerId}/document`, admin)
  check('document: 200, PDF, inline, real bytes', [doc.status, doc.headers.get('content-type'), doc.headers.get('content-disposition')?.startsWith('inline'), doc.text.startsWith('%PDF')], [200, 'application/pdf', true, true])
  check('document without a token → 401', (await call('GET', `/admin/verifications/${ownerId}/document`)).status, 401)
  check('document as the owner → 403', (await call('GET', `/admin/verifications/${ownerId}/document`, owner)).status, 403)
  check('document of someone with none → 404', (await call('GET', `/admin/verifications/${studentId}/document`, admin)).status, 404)
  check('bad id → 400', (await call('GET', '/admin/verifications/abc/document', admin)).status, 400)

  console.log('--- Admin: decide')
  const noNote = await call('PATCH', `/admin/verifications/${ownerId}`, admin, { status: 'rejected' })
  check('reject without a note → 400 + field error', [noNote.status, Boolean(noNote.json.errors?.note)], [400, true])
  check('status "maybe" → 400', (await call('PATCH', `/admin/verifications/${ownerId}`, admin, { status: 'maybe' })).status, 400)
  const rejected = await call('PATCH', `/admin/verifications/${ownerId}`, admin, { status: 'rejected', note: 'The name on the deed is not yours.' })
  check('reject → 200', rejected.status, 200)
  const ownerView = (await call('GET', '/owner/verification', owner)).json
  check('owner sees rejected + the note', [ownerView.status, ownerView.note], ['rejected', 'The name on the deed is not yours.'])
  check('decide again → 404 (nothing pending)', (await call('PATCH', `/admin/verifications/${ownerId}`, admin, { status: 'approved' })).status, 404)
  check('owner can re-upload after a rejection', (await upload(owner, PDF, 'New deed.pdf', 'application/pdf')).status, 201)
  const approved = await call('PATCH', `/admin/verifications/${ownerId}`, admin, { status: 'approved' })
  check('approve (no note needed) → 200', approved.status, 200)
  check('isVerified is now true', (await db.collection('users').findOne({ _id: ownerId })).ownerProfile.isVerified, true)
  check('owner sees approved', (await call('GET', '/owner/verification', owner)).json.status, 'approved')
  check('upload when verified → 400', (await upload(owner, PDF, 'more.pdf', 'application/pdf')).status, 400)
  check('owner got 2 notifications (rejected, verified)', await db.collection('notifications').countDocuments({ user: ownerId }), 2)
  const logs = await db.collection('activityLogs').find({ targetId: ownerId }).sort({ createdAt: 1 }).toArray()
  check('2 log entries', logs.map((entry) => [entry.action, entry.details.note || null]), [['owner_rejected', 'The name on the deed is not yours.'], ['owner_verified', null]])
} finally {
  const ids = [adminId, ownerId, studentId]
  const requests = await db.collection('verificationRequests').find({ owner: ownerId }).toArray()
  requests.flatMap((request) => request.documents).forEach((document) => { try { unlinkSync(`${DIR}/${document.url}`) } catch { /* already gone */ } })
  await db.collection('verificationRequests').deleteMany({ owner: ownerId })
  await db.collection('notifications').deleteMany({ $or: [{ user: { $in: ids } }, { title: 'Owner verification request', message: /VC owner/ }] })
  await db.collection('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: ids } }] })
  await db.collection('users').deleteMany({ verifyTest: true })
  const left = readdirSync(DIR).filter((name) => !filesBefore.has(name))
  console.log(`\n${passed} passed, ${failed} failed | test files left on disk: ${left.length}`)
  await client.close()
}
