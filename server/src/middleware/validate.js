import { validationResult } from 'express-validator'
import { AppError } from '../utils/AppError.js'

// Goes right after the express-validator rules in a route. Sends 400 with { message, errors: { field: 'msg' } }.
export function validate(req, res, next) {
  const result = validationResult(req)
  if (result.isEmpty()) return next()

  const errors = {}
  result.array().forEach((error) => {
    // Keep only the first message of each field
    if (!errors[error.path]) errors[error.path] = error.msg
  })
  throw new AppError('Please check the highlighted fields.', 400, errors)
}
