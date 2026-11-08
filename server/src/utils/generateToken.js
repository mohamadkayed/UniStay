import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'

// The login token. It proves who the user is, so the server doesn't have to remember sessions.
export function generateToken(user) {
  return jwt.sign({ id: user._id.toString(), role: user.role }, env.JWT_SECRET, { expiresIn: env.JWT_EXPIRES_IN })
}
