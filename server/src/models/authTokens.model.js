import { getDb } from '../config/db.js'

export function getAuthTokensCollection() {
  return getDb().collection('authTokens')
}

// type: 'verify_email' or 'reset_password'. Finds the token and marks it used in one step,
// so two requests at the same moment can't both use it. Returns null if it's used, expired or wrong.
export function useToken(tokenHash, type) {
  const now = new Date()
  return getAuthTokensCollection().findOneAndUpdate(
    { tokenHash, type, usedAt: null, expiresAt: { $gt: now } },
    { $set: { usedAt: now, updatedAt: now } },
  )
}
