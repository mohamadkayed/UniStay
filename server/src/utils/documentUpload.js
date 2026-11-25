import { randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { open, unlink } from 'node:fs/promises'
import path from 'node:path'
import multer from 'multer'
import { AppError } from './AppError.js'

// Owners' verification documents. PRIVATE: this folder is never served by express.static (see app.js).
// Only the admin route GET /api/admin/verifications/:userId/document can send a file from here.
export const VERIFICATION_UPLOADS_DIR = 'uploads/verification'
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB
const EXTENSIONS = { 'application/pdf': 'pdf', 'image/jpeg': 'jpg', 'image/png': 'png' }

// The first bytes of each real file type. The browser's "type" is only what the file name says,
// so a renamed .exe could claim to be a PDF. Reading the start of the file checks what it really is.
const MAGIC_BYTES = {
  pdf: [0x25, 0x50, 0x44, 0x46], // "%PDF"
  jpg: [0xff, 0xd8, 0xff],
  png: [0x89, 0x50, 0x4e, 0x47],
}

mkdirSync(VERIFICATION_UPLOADS_DIR, { recursive: true })

const uploadDocument = multer({
  storage: multer.diskStorage({
    destination: VERIFICATION_UPLOADS_DIR,
    // A random name: impossible to guess, and the owner's own file name never touches the disk
    filename: (req, file, done) => done(null, `${randomBytes(16).toString('hex')}.${EXTENSIONS[file.mimetype]}`),
  }),
  limits: { fileSize: MAX_FILE_SIZE, files: 1 },
  fileFilter: (req, file, done) => {
    if (EXTENSIONS[file.mimetype]) return done(null, true)
    done(new AppError('Only PDF, JPG or PNG documents are allowed.', 400))
  },
}).single('document')

// multer's own errors (too big) have no status code, so they would become a 500. This turns them into a 400.
export function verificationDocumentUpload(req, res, next) {
  uploadDocument(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      return next(new AppError(error.code === 'LIMIT_FILE_SIZE' ? 'The document must be 5 MB or less.' : 'Send one document only.', 400))
    }
    next(error)
  })
}

// True when the saved file really starts like a PDF, JPG or PNG (the type its extension says)
export async function hasRealFileType(fileName) {
  const expected = MAGIC_BYTES[path.extname(fileName).slice(1)]
  const file = await open(path.join(VERIFICATION_UPLOADS_DIR, fileName))
  try {
    const { buffer } = await file.read(Buffer.alloc(expected.length), 0, expected.length, 0)
    return expected.every((byte, index) => buffer[index] === byte)
  } finally {
    await file.close()
  }
}

// Only names our upload created (32 hex characters + our extension). This also blocks "../" tricks.
export function isDocumentFileName(name) {
  return /^[a-f0-9]{32}\.(pdf|jpg|png)$/.test(name) || /^seed-[a-z0-9-]+\.pdf$/.test(name)
}

// The full path of a stored document, for res.sendFile (which needs an absolute path)
export function documentPath(fileName) {
  return path.resolve(VERIFICATION_UPLOADS_DIR, fileName)
}

// Removes a document that was refused (wrong type, or the owner can't ask now). Already gone is fine.
export async function deleteDocument(fileName) {
  if (isDocumentFileName(fileName)) await unlink(path.join(VERIFICATION_UPLOADS_DIR, fileName)).catch(() => {})
}
