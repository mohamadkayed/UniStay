import bcrypt from 'bcryptjs'
import { createHash, randomBytes } from 'node:crypto'
import { env } from '../config/env.js'
import { getAuthTokensCollection, useToken } from '../models/authTokens.model.js'
import { findUserByEmail, getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { generateToken } from '../utils/generateToken.js'
import { sendEmail } from '../utils/sendEmail.js'

const VERIFY_EMAIL = 'verify_email'
const RESET_PASSWORD = 'reset_password'
const VERIFY_LIFETIME_MS = 24 * 60 * 60 * 1000
const RESET_LIFETIME_MS = 60 * 60 * 1000
const SALT_ROUNDS = 10
const BAD_LINK_MESSAGE = 'This link is invalid or has expired.'

// Compared when the email doesn't exist, so a wrong email takes as long as a wrong password
const FAKE_PASSWORD_HASH = bcrypt.hashSync('no-such-user', SALT_ROUNDS)

function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

// The email gets the real token. The database only keeps its hash, so a leaked database can't be used to log in.
async function createAuthToken(userId, type, lifetimeMs) {
  const tokens = getAuthTokensCollection()
  // A new link cancels the older ones of the same type
  await tokens.deleteMany({ user: userId, type })

  const token = randomBytes(32).toString('hex')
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

export async function registerUser({ fullName, email, phone, password, role, gender }) {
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
  // A used email fails here on the unique index, and errorHandler answers 409
  const { insertedId } = await getUsersCollection().insertOne(user)
  await sendVerificationEmail({ ...user, _id: insertedId })
}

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

export async function loginUser({ email, password }) {
  const user = await findUserByEmail(email)
  const isPasswordCorrect = await bcrypt.compare(password, user?.passwordHash || FAKE_PASSWORD_HASH)
  if (!user || !isPasswordCorrect) throw new AppError('Invalid email or password', 401)

  // Checked after the password, so only the account's real owner can learn its status
  if (user.status === 'unverified') {
    throw new AppError('Please verify your email before logging in.', 403, undefined, 'EMAIL_NOT_VERIFIED')
  }
  if (user.status === 'suspended') throw new AppError('Your account is suspended.', 403)

  return {
    token: generateToken(user),
    user: { _id: user._id, fullName: user.fullName, email: user.email, role: user.role },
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
    { $set: { passwordHash: await bcrypt.hash(password, SALT_ROUNDS), updatedAt: new Date() } },
  )
}
