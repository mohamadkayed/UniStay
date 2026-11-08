// An error we throw on purpose, with the HTTP status to send. errorHandler turns it into the response.
// errors is optional: { field: 'message' } for validation errors.
// code is optional: a fixed text the client can check, like 'EMAIL_NOT_VERIFIED'.
export class AppError extends Error {
  constructor(message, statusCode, errors, code) {
    super(message)
    this.statusCode = statusCode
    this.errors = errors
    this.code = code
  }
}
