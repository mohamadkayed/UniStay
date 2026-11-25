import { randomBytes } from 'node:crypto'
import { mkdirSync } from 'node:fs'
import { unlink } from 'node:fs/promises'
import path from 'node:path'
import multer from 'multer'
import { AppError } from './AppError.js'

export const LISTING_UPLOADS_DIR = 'uploads/listings'
export const MAX_PHOTOS = 8
const MAX_FILE_SIZE = 5 * 1024 * 1024 // 5 MB

// The browser tells us the type; we choose the extension ourselves, never from the user's file name
const EXTENSIONS = { 'image/jpeg': 'jpg', 'image/png': 'png', 'image/webp': 'webp' }

// The folder must exist before multer can save into it
mkdirSync(LISTING_UPLOADS_DIR, { recursive: true })

const storage = multer.diskStorage({
  destination: LISTING_UPLOADS_DIR,
  // A random name: two owners can upload "room.jpg" without overwriting each other, and nobody can guess other files
  filename: (req, file, done) => done(null, `${randomBytes(16).toString('hex')}.${EXTENSIONS[file.mimetype]}`),
})

const uploadPhotos = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_PHOTOS },
  fileFilter: (req, file, done) => {
    if (EXTENSIONS[file.mimetype]) return done(null, true)
    done(new AppError('Only JPG, PNG or WEBP photos are allowed.', 400))
  },
}).array('photos', MAX_PHOTOS)

// multer's own errors (too big, too many) have no status code, so they would become a 500. This turns them into a 400.
export function listingPhotosUpload(req, res, next) {
  uploadPhotos(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      const message = error.code === 'LIMIT_FILE_SIZE' ? 'Each photo must be 5 MB or less.' : `You can upload up to ${MAX_PHOTOS} photos.`
      return next(new AppError(message, 400))
    }
    next(error)
  })
}

// Only names that our own upload created: 32 hex characters and our extension. This also blocks "../" paths.
export function isUploadedFileName(name) {
  return /^[a-f0-9]{32}\.(jpg|png|webp)$/.test(name)
}

// Deletes our uploaded files from the disk. Seed photos ("/seed-photos/...") live in the client, so they are skipped.
// A file that is already gone is not an error: the database is what matters.
export async function deletePhotoFiles(fileNames) {
  const ours = fileNames.filter(isUploadedFileName)
  await Promise.all(ours.map((name) => unlink(path.join(LISTING_UPLOADS_DIR, name)).catch(() => {})))
}
