import { getDb } from '../config/db.js'

export function getUsersCollection() {
  return getDb().collection('users')
}

export function findUserById(userId) {
  return getUsersCollection().findOne({ _id: userId })
}

// Emails are stored in lowercase, so "Nour@Mail.com" and "nour@mail.com" are one account
export function findUserByEmail(email) {
  return getUsersCollection().findOne({ email: email.toLowerCase() })
}

// Use this before sending any user to the client: the password hash must never leave the server
export function toPublicUser(user) {
  const publicUser = { ...user }
  delete publicUser.passwordHash
  delete publicUser.passwordChangedAt // only the server needs it
  return publicUser
}
