import { rateLimit } from 'express-rate-limit'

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

export const loginLimiter = createLimiter()
export const registerLimiter = createLimiter()
export const forgotPasswordLimiter = createLimiter()
export const resendVerificationLimiter = createLimiter()
export const changePasswordLimiter = createLimiter()
