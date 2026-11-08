import { AppError } from '../utils/AppError.js'

// Runs when no route matched the URL
export function notFound(req) {
  throw new AppError(`Route not found: ${req.method} ${req.originalUrl}`, 404)
}
