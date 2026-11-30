// Tests the proof of ownership (deed or lease) of a listing: upload rules, submit rule, privacy, admin download.
// Temporary data and files are removed at the end. `node tests/39-listing-proof.test.js clean` only removes the data.
import { existsSync, readdirSync, unlinkSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import bcrypt from 'bcryptjs'
import mongodb from 'mongodb'
import { API_URL, DB_NAME, MONGO_URI, SERVER_URL, apiCall as call, apiUpload as upload, isInSearch } from './helpers.js'

const DIR = fileURLToPath(new URL('../uploads/verification', import.meta.url))
const client = await new mongodb.MongoClient(MONGO_URI).connect()
const db = client.db(DB_NAME)
const col = (name) => db.collection(name)
const now = new Date(), PW = 'Proof2026x', hash = await bcrypt.hash(PW, 10)
const emails = ['pf.admin@unistay.test', 'pf.owner@unistay.test', 'pf.owner2@unistay.test', 'pf.student@unistay.test']
const PDF = Buffer.from('%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\ntrailer\n<< /Root 1 0 R >>\n%%EOF')
let passed = 0, failed = 0
const check = (name, ok, extra = '') => { ok ? passed++ : failed++; console.log(`${ok ? 'PASS' : 'FAIL'} ${name} ${ok ? '' : extra}`) }
const filesBefore = new Set(readdirSync(DIR))

async function cleanup() {
  const ids = (await col('users').find({ email: { $in: emails } }).toArray()).map((u) => u._id)
  const listings = await col('listings').find({ owner: { $in: ids } }).toArray()
  listings.forEach((l) => { if (l.proofDocument && !l.proofDocument.url.startsWith('seed-')) try { unlinkSync(`${DIR}/${l.proofDocument.url}`) } catch { /* gone */ } })
  const lids = listings.map((l) => l._id)
  await col('notifications').deleteMany({ user: { $in: ids } })
  await col('activityLogs').deleteMany({ $or: [{ actor: { $in: ids } }, { targetId: { $in: lids } }] })
  await col('listings').deleteMany({ _id: { $in: lids } })
  await col('users').deleteMany({ _id: { $in: ids } })
}
await cleanup()
if (process.argv[2] === 'clean') { await client.close(); process.exit(0) }

const ids = {}
for (const [index, email] of emails.entries()) {
  const role = ['admin', 'owner', 'owner', 'student'][index]
  ids[email] = (await col('users').insertOne({ fullName: `Pf ${role} ${index}`, email, phone: `7100003${index}`, passwordHash: hash, role, status: 'active', gender: 'female', ...(role === 'owner' && { ownerProfile: { isVerified: false } }), createdAt: now, updatedAt: now })).insertedId
}
const template = await col('listings').findOne({ title: 'Gemmayzeh Single Room' })
delete template._id
delete template.proofDocument
const addListing = async (title, status = 'draft') => (await col('listings').insertOne({ ...template, isSeed: false, title, owner: ids[emails[1]], status, adminFeedback: [], lastConfirmedAt: now, createdAt: now, updatedAt: now })).insertedId
const listingId = await addListing('PF Proof Studio')
const legacyId = await addListing('PF Old listing', 'pending')
const login = async (email) => (await (await fetch(`${API_URL}/auth/login`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password: PW }) })).json()).token
const [adminT, ownerT, owner2T, studentT] = await Promise.all(emails.map(login))
const proofPath = (id) => `/owner/listings/${id}/proof`
const storedName = async () => (await col('listings').findOne({ _id: listingId })).proofDocument?.url

try {
  const noProof = await call(`/owner/listings/${listingId}/submit`, ownerT, 'POST')
  check('submit without proof -> 400 naming the proof', noProof.status === 400 && /proof/i.test(noProof.body.errors?.proof || ''), JSON.stringify(noProof.body))
  check('no token -> 401', (await upload(proofPath(listingId), '', PDF, 'deed.pdf', 'application/pdf')).status === 401)
  check('student -> 403', (await upload(proofPath(listingId), studentT, PDF, 'deed.pdf', 'application/pdf')).status === 403)
  check('another owner -> 404', (await upload(proofPath(listingId), owner2T, PDF, 'deed.pdf', 'application/pdf')).status === 404)
  check('no file -> 400', (await call(proofPath(listingId), ownerT, 'POST', {})).status === 400)
  check('a .txt file -> 400', (await upload(proofPath(listingId), ownerT, 'hello', 'notes.txt', 'text/plain')).status === 400)
  check('a program renamed .pdf -> 400 (real type)', (await upload(proofPath(listingId), ownerT, Buffer.from('MZ-not-a-pdf'), 'deed.pdf', 'application/pdf')).status === 400)
  check('6 MB file -> 400', (await upload(proofPath(listingId), ownerT, Buffer.concat([PDF, Buffer.alloc(6 * 1024 * 1024)]), 'big.pdf', 'application/pdf')).status === 400)
  check('refused files are not left on the disk', readdirSync(DIR).every((name) => filesBefore.has(name)))

  const first = await upload(proofPath(listingId), ownerT, PDF, 'my-deed.pdf', 'application/pdf')
  const firstName = await storedName()
  check('valid PDF -> 200 with proof { name, uploadedAt }', first.status === 200 && first.body.proof?.name === 'my-deed.pdf' && first.body.proof?.uploadedAt, JSON.stringify(first.body.proof))
  check('answer never contains the stored file name', !JSON.stringify(first.body).includes(firstName) && !('proofDocument' in first.body))
  check('file is on the disk, with a random name', existsSync(`${DIR}/${firstName}`) && /^[a-f0-9]{32}\.pdf$/.test(firstName))
  check('file is not public', (await fetch(`${SERVER_URL}/uploads/verification/${firstName}`)).status === 404)

  const second = await upload(proofPath(listingId), ownerT, PDF, 'lease.pdf', 'application/pdf')
  const secondName = await storedName()
  check('replace -> new name, old file deleted', second.status === 200 && second.body.proof.name === 'lease.pdf' && secondName !== firstName && !existsSync(`${DIR}/${firstName}`) && existsSync(`${DIR}/${secondName}`))

  check('owner submits now', (await call(`/owner/listings/${listingId}/submit`, ownerT, 'POST')).status === 200)
  check('pending listing can not change its proof -> 400', (await upload(proofPath(listingId), ownerT, PDF, 'x.pdf', 'application/pdf')).status === 400)

  const view = await call(`/admin/listings/${listingId}`, adminT)
  check('admin sees proof name, not the stored name', view.status === 200 && view.body.proof?.name === 'lease.pdf' && !JSON.stringify(view.body).includes(secondName))
  const legacy = await call(`/admin/listings/${legacyId}`, adminT)
  check('older listing without proof: proof is null, still reviewable', legacy.status === 200 && legacy.body.proof === null)

  const file = await fetch(`${API_URL}/admin/listings/${listingId}/proof`, { headers: { Authorization: `Bearer ${adminT}` } })
  const bytes = Buffer.from(await file.arrayBuffer())
  check('admin downloads the file: 200, a real PDF, shown inline', file.status === 200 && bytes.subarray(0, 4).toString() === '%PDF' && (file.headers.get('content-disposition') || '').startsWith('inline'))
  check('download: no token -> 401, owner -> 403, student -> 403', [(await call(`/admin/listings/${listingId}/proof`)).status, (await call(`/admin/listings/${listingId}/proof`, ownerT)).status, (await call(`/admin/listings/${listingId}/proof`, studentT)).status].join() === '401,403,403')
  check('download: listing without proof -> 404, bad id -> 400', [(await call(`/admin/listings/${legacyId}/proof`, adminT)).status, (await call('/admin/listings/abc/proof', adminT)).status].join() === '404,400')

  check('admin rejects, owner can replace the proof', (await call(`/admin/listings/${listingId}/review`, adminT, 'PATCH', { decision: 'rejected', message: 'The lease is not in your name.' })).status === 200 && (await upload(proofPath(listingId), ownerT, PDF, 'deed-2.pdf', 'application/pdf')).status === 200)
  check('owner resubmits, admin approves', (await call(`/owner/listings/${listingId}/submit`, ownerT, 'POST')).status === 200 && (await call(`/admin/listings/${listingId}/review`, adminT, 'PATCH', { decision: 'approved' })).status === 200)

  const publicDorm = await call(`/dorms/${listingId}`)
  const publicText = JSON.stringify(publicDorm.body)
  check('public dorm page does not leak the proof', publicDorm.status === 200 && !publicText.includes('proof') && !publicText.includes(await storedName()))
  check('search results do not leak it either', await isInSearch(listingId) && !JSON.stringify((await call('/dorms?limit=50')).body).includes(await storedName()))
  check('live listing can not change its proof -> 400', (await upload(proofPath(listingId), ownerT, PDF, 'x.pdf', 'application/pdf')).status === 400)

  // Review fixes: Arabic file names, a file missing from disk, two replaces at once, the upload limit
  const raceId = await addListing('PF Race')
  const arabic = await upload(proofPath(raceId), ownerT, PDF, 'سند ملكية.pdf', 'application/pdf')
  check('Arabic file name is kept as typed', arabic.body?.proof?.name === 'سند ملكية.pdf', JSON.stringify(arabic.body?.proof?.name))
  await Promise.all([1, 2].map((n) => upload(proofPath(raceId), ownerT, PDF, `lease-${n}.pdf`, 'application/pdf')))
  const raceFile = (await col('listings').findOne({ _id: raceId })).proofDocument.url
  const testFilesNow = readdirSync(DIR).filter((name) => !filesBefore.has(name))
  const liveProofs = (await col('listings').find({ owner: ids[emails[1]], proofDocument: { $exists: true } }).toArray()).map((l) => l.proofDocument.url)
  check('two replaces at once leave no orphan file', existsSync(`${DIR}/${raceFile}`) && testFilesNow.every((name) => liveProofs.includes(name)), JSON.stringify({ testFilesNow, liveProofs }))
  const goneId = await addListing('PF File gone', 'pending')
  await col('listings').updateOne({ _id: goneId }, { $set: { proofDocument: { name: 'gone.pdf', url: 'seed-file-that-was-deleted.pdf', uploadedAt: now } } })
  const gone = await call(`/admin/listings/${goneId}/proof`, adminT)
  check('missing file -> 404 with a clean message, no server path', gone.status === 404 && /missing/i.test(gone.body?.message) && !/[A-Z]:\\|uploads/i.test(JSON.stringify(gone.body)), JSON.stringify(gone.body))
  const tries = []
  for (let i = 0; i < 31; i++) tries.push((await call(proofPath(listingId), owner2T, 'POST', {})).status)
  // owner2 already tried 1 upload above ("another owner -> 404"), so 29 more are allowed and the next one is refused
  check('upload limit: 30 uploads in 15 minutes, then 429', tries.indexOf(429) === 29 && tries.slice(29).every((status) => status === 429), tries.join(','))

  const draftId = await addListing('PF Draft to delete')
  await upload(proofPath(draftId), ownerT, PDF, 'deed.pdf', 'application/pdf')
  const draftFile = (await col('listings').findOne({ _id: draftId })).proofDocument.url
  const removed = await call(`/owner/listings/${draftId}`, ownerT, 'DELETE')
  check('deleting a draft deletes its proof file', removed.status < 300 && !existsSync(`${DIR}/${draftFile}`))
} finally {
  await cleanup()
  const left = readdirSync(DIR).filter((name) => !filesBefore.has(name))
  left.forEach((name) => unlinkSync(`${DIR}/${name}`))
  console.log(`\n${passed} passed, ${failed} failed | test files left on disk: ${left.length}`)
  await client.close()
}
