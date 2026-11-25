import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { findUserById, toPublicUser } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { isValidObjectId, toObjectId } from '../utils/objectId.js'

// The client sends the header "Authorization: Bearer <token>". Gives back the token's content: { id, iat }
function readToken(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ')
  if (scheme !== 'Bearer' || !token) throw new AppError('Please log in.', 401)

  try {
    // verify checks the signature and the expiry date; only HS256 is accepted
    return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] })
  } catch {
    // Expired, changed or fake: the user just needs to log in again
    throw new AppError('Your session has expired. Please log in again.', 401)
  }
}

// Loads the user from the database on each request, so a deleted or suspended account stops working right away
export async function auth(req, res, next) {
  const { id: userId, iat: issuedAt } = readToken(req)
  const user = isValidObjectId(userId) ? await findUserById(toObjectId(userId)) : null
  if (!user) throw new AppError('Your session has expired. Please log in again.', 401)
  // A token made before the last password change is refused, so a stolen login stops working.
  // iat ("issued at") is in seconds, the date is in milliseconds.
  if (user.passwordChangedAt && issuedAt < Math.floor(user.passwordChangedAt.getTime() / 1000)) {
    throw new AppError('Your password was changed. Please log in again.', 401)
  }
  if (user.status === 'suspended') throw new AppError('Your account is suspended.', 403)

  req.user = toPublicUser(user) // without the password hash; controllers read the user from here
  next() // go on to the next middleware or the controller
}
