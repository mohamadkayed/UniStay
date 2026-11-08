import { getDb } from '../config/db.js'

export function getUniversitiesCollection() {
  return getDb().collection('universities')
}

export function findActiveUniversities() {
  return getUniversitiesCollection().find({ isActive: true }).sort({ name: 1 }).toArray()
}
