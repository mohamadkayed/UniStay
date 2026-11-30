import { env } from '../config/env.js'
import { AppError } from '../utils/AppError.js'
import { buildErrorBody } from '../utils/response.js'

const DUPLICATE_KEY_CODE = 11000
const DOCUMENT_VALIDATION_CODE = 121

function getStatusAndMessage(error) {
  if (error.code === DUPLICATE_KEY_CODE) {
    // keyValue is what the unique index rejected, for example { email: 'a@b.com' }
    const field = Object.keys(error.keyValue || {})[0] || 'value'
    return { status: 409, message: `This ${field} is already in use.` }
  }
  if (error.type === 'entity.parse.failed') return { status: 400, message: 'The request body is not valid JSON.' }
  // The $jsonSchema rules in Compass refused the document. The details are in the server's log.
  if (error.code === DOCUMENT_VALIDATION_CODE) return { status: 500, message: 'This could not be saved because the database rules refused it.' }

  const status = error.statusCode || error.status || 500
  // A 500 is a bug on our side: its details help attackers, not users
  const message = status >= 500 && env.NODE_ENV === 'production' ? 'Something went wrong. Please try again.' : error.message
  return { status, message }
}

// Express knows this is the error handler because it has 4 parameters, so "next" must stay
export function errorHandler(error, req, res, next) { // eslint-disable-line no-unused-vars
  const { status, message } = getStatusAndMessage(error)
  if (status >= 500) console.error(error)

  // Only our own codes: MongoDB and Node errors also have a "code" that the client shouldn't see
  const code = error instanceof AppError ? error.code : undefined
  const body = buildErrorBody(message, error.errors, code)
  // The stack trace (file names and lines) is never sent: it helps attackers, not users.
  // 500 errors are already printed in the server console above, where the developer reads them.
  res.status(status).json(body)
}
