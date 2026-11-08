import { AppError } from '../utils/AppError.js'

// Goes after auth, for example: router.post('/', auth, requireRole('student'), controller)
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) throw new AppError('You are not allowed to do this.', 403)
    next()
  }
}
