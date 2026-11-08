import jwt from 'jsonwebtoken'
import { env } from '../config/env.js'
import { findUserById, toPublicUser } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { isValidObjectId, toObjectId } from '../utils/objectId.js'

function readUserId(req) {
  const [scheme, token] = (req.headers.authorization || '').split(' ')
  if (scheme !== 'Bearer' || !token) throw new AppError('Please log in.', 401)

  try {
    return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }).id
  } catch {
    // Expired, changed or fake: the user just needs to log in again
    throw new AppError('Your session has expired. Please log in again.', 401)
  }
}

// Loads the user from the database on each request, so a deleted or suspended account stops working right away
export async function auth(req, res, next) {
  const userId = readUserId(req)
  const user = isValidObjectId(userId) ? await findUserById(toObjectId(userId)) : null
  if (!user) throw new AppError('Your session has expired. Please log in again.', 401)
  if (user.status === 'suspended') throw new AppError('Your account is suspended.', 403)

  req.user = toPublicUser(user)
  next()
}
