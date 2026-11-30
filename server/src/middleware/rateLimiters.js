import { ipKeyGenerator, rateLimit } from 'express-rate-limit'

const FIFTEEN_MINUTES = 15 * 60 * 1000
const MAX_ATTEMPTS = 10

// Slows down password guessing and email spam. Counted per IP address, separately for each route.
function createLimiter() {
  return rateLimit({
    windowMs: FIFTEEN_MINUTES,
    limit: MAX_ATTEMPTS,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many attempts. Please try again in 15 minutes.' },
  })
}

// Login is different: a whole campus can share one IP address (the university Wi-Fi).
// So only FAILED logins count, and they count per IP + email: guessing one account's password
// is still stopped after 10 tries, but students logging in normally never block each other.
// ipKeyGenerator turns the IP into a safe key (it groups IPv6 addresses correctly).
export const loginLimiter = rateLimit({
  windowMs: FIFTEEN_MINUTES,
  limit: MAX_ATTEMPTS,
  skipSuccessfulRequests: true,
  keyGenerator: (req) => `${ipKeyGenerator(req.ip)}|${String(req.body?.email || '').toLowerCase()}`,
  standardHeaders: true,
  legacyHeaders: false,
  message: { message: 'Too many failed attempts for this email. Please try again in 15 minutes.' },
})

export const registerLimiter = createLimiter()
export const forgotPasswordLimiter = createLimiter()
export const resendVerificationLimiter = createLimiter()
export const changePasswordLimiter = createLimiter()

// Limits for logged-in actions (sending requests, messages, reports). Counted per USER, not per IP,
// so students on the same Wi-Fi never block each other, but one account cannot flood owners or admins.
// Must come AFTER the auth middleware, because it reads req.user.
const ONE_HOUR = 60 * 60 * 1000
const TEN_MINUTES = 10 * 60 * 1000

function createUserLimiter(windowMs, limit, message) {
  return rateLimit({
    windowMs,
    limit,
    keyGenerator: (req) => String(req.user._id),
    standardHeaders: true,
    legacyHeaders: false,
    message: { message },
  })
}

export const requestLimiter = createUserLimiter(ONE_HOUR, 20, 'You sent too many requests. Please try again in an hour.')
export const messageLimiter = createUserLimiter(TEN_MINUTES, 60, 'You are sending messages too fast. Please wait a few minutes.')
export const reportLimiter = createUserLimiter(ONE_HOUR, 10, 'You sent too many reports. Please try again in an hour.')
export const roommateRequestLimiter = createUserLimiter(ONE_HOUR, 20, 'You sent too many roommate requests. Please try again in an hour.')
// Every upload (listing photos, proof of ownership, verification document) is saved on the disk,
// so one account can send at most 30 upload requests per 15 minutes. It runs before multer,
// so a refused request never saves a file. A normal owner needs far fewer (a listing has at most 8 photos).
export const uploadLimiter = createUserLimiter(FIFTEEN_MINUTES, 30, 'You uploaded too many files. Please wait 15 minutes and try again.')
