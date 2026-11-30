import bcrypt from 'bcryptjs'
import { createHash, randomBytes } from 'node:crypto'
import { env } from '../config/env.js'
import { getCampusesCollection } from '../models/campuses.model.js'
import { getAuthTokensCollection, useToken } from '../models/authTokens.model.js'
import { findUserByEmail, getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { generateToken } from '../utils/generateToken.js'
import { toObjectId } from '../utils/objectId.js'
import { sendEmail } from '../utils/sendEmail.js'

const VERIFY_EMAIL = 'verify_email'
const RESET_PASSWORD = 'reset_password'
const VERIFY_LIFETIME_MS = 24 * 60 * 60 * 1000
const RESET_LIFETIME_MS = 60 * 60 * 1000
const SALT_ROUNDS = 10
const BAD_LINK_MESSAGE = 'This link is invalid or has expired.'

// Compared when the email doesn't exist, so a wrong email takes as long as a wrong password
const FAKE_PASSWORD_HASH = bcrypt.hashSync('no-such-user', SALT_ROUNDS)

// sha256 is one-way: the same token always gives the same hash, but the hash cannot give the token back
function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

// The email gets the real token. The database only keeps its hash, so a leaked database can't be used to log in.
async function createAuthToken(userId, type, lifetimeMs) {
  const tokens = getAuthTokensCollection()
  // A new link cancels the older ones of the same type
  await tokens.deleteMany({ user: userId, type })

  const token = randomBytes(32).toString('hex') // 32 random bytes: impossible to guess
  const now = new Date()
  await tokens.insertOne({
    user: userId,
    type,
    tokenHash: hashToken(token),
    expiresAt: new Date(now.getTime() + lifetimeMs),
    usedAt: null,
    createdAt: now,
    updatedAt: now,
  })
  return token
}

async function sendVerificationEmail(user) {
  const token = await createAuthToken(user._id, VERIFY_EMAIL, VERIFY_LIFETIME_MS)
  await sendEmail({
    to: user.email,
    subject: 'Verify your UniStay email',
    text: `Hi ${user.fullName},\n\nOpen this link to verify your email (it works for 24 hours):\n${env.CLIENT_URL}/verify-email/${token}`,
  })
}

// Creates the account as "unverified" and emails the link. The password is stored only as a bcrypt hash.
export async function registerUser({ fullName, email, phone, password, role, gender, university }) {
  const now = new Date()
  const user = {
    fullName,
    email: email.toLowerCase(),
    phone,
    passwordHash: await bcrypt.hash(password, SALT_ROUNDS),
    role,
    gender,
    status: 'unverified',
    createdAt: now,
    updatedAt: now,
  }
  if (role === 'student' && university) {
    const campus = await getCampusesCollection().findOne({ _id: toObjectId(university), isActive: true })
    if (!campus) throw new AppError('Please check the highlighted fields.', 400, { university: 'Choose your university' })
    user.studentProfile = { campus: campus._id }
  }
  // A used email fails here on the unique index, and errorHandler answers 409
  const { insertedId } = await getUsersCollection().insertOne(user)
  await sendVerificationEmail({ ...user, _id: insertedId })
}

// useToken finds the token by its hash and marks it as used, so a link works only once
export async function verifyEmail(token) {
  const authToken = await useToken(hashToken(token), VERIFY_EMAIL)
  if (!authToken) throw new AppError(BAD_LINK_MESSAGE, 400)

  // Only an unverified account changes, so a link can't reactivate a suspended one
  await getUsersCollection().updateOne(
    { _id: authToken.user, status: 'unverified' },
    { $set: { status: 'active', updatedAt: new Date() } },
  )
}

// The caller always answers the same, so nobody can find out which emails are registered
export async function resendVerification(email) {
  const user = await findUserByEmail(email)
  if (user?.status === 'unverified') await sendVerificationEmail(user)
}

// Same error for a wrong email and a wrong password, so an attacker learns nothing
export async function loginUser({ email, password }, isMobile = false) {
  const user = await findUserByEmail(email)
  const isPasswordCorrect = await bcrypt.compare(password, user?.passwordHash || FAKE_PASSWORD_HASH)
  if (!user || !isPasswordCorrect) throw new AppError('Invalid email or password', 401)

  // Checked after the password, so only the account's real owner can learn its status
  if (user.status === 'unverified') {
    throw new AppError('Please verify your email before logging in.', 403, undefined, 'EMAIL_NOT_VERIFIED')
  }
  if (user.status === 'suspended') throw new AppError('Your account is suspended.', 403)
  if (isMobile && user.role === 'admin') throw new AppError('Admins use the UniStay website.', 403, undefined, 'ADMIN_USE_WEBSITE')

  // The token is a signed JWT with the user id inside. Only a few safe fields go to the client.
  return {
    token: generateToken(user),
    // gender lets the client hide the request form on dorms of the other gender
    user: {
      _id: user._id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      gender: user.gender,
      isVerified: true, // an unverified email was refused above
      isOwnerVerified: user.ownerProfile?.isVerified === true, // the "Verified owner" badge
    },
  }
}

// The caller always answers the same, so nobody can find out which emails are registered
export async function forgotPassword(email) {
  const user = await findUserByEmail(email)
  if (!user || user.status === 'suspended') return

  const token = await createAuthToken(user._id, RESET_PASSWORD, RESET_LIFETIME_MS)
  await sendEmail({
    to: user.email,
    subject: 'Reset your UniStay password',
    text: `Hi ${user.fullName},\n\nOpen this link to choose a new password (it works for 1 hour):\n${env.CLIENT_URL}/reset-password/${token}\n\nIf you didn't ask for this, you can ignore this email.`,
  })
}

export async function resetPassword(token, password) {
  const authToken = await useToken(hashToken(token), RESET_PASSWORD)
  if (!authToken) throw new AppError(BAD_LINK_MESSAGE, 400)

  await getUsersCollection().updateOne(
    { _id: authToken.user },
    // passwordChangedAt logs out every device that was logged in with the old password
    { $set: { passwordHash: await bcrypt.hash(password, SALT_ROUNDS), passwordChangedAt: new Date(), updatedAt: new Date() } },
  )
}
