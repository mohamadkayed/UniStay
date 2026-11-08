import { ObjectId } from 'mongodb'
import { AppError } from './AppError.js'

// A real id is exactly 24 hex characters. ObjectId.isValid() alone also accepts any 12-character text.
export function isValidObjectId(id) {
  return typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id)
}

// Turns the id from a URL into an ObjectId, or answers 400 if it is not a valid id
export function toObjectId(id) {
  if (!isValidObjectId(id)) throw new AppError('Invalid id.', 400)
  return new ObjectId(id)
}
