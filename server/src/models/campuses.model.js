import { getDb } from '../config/db.js'

export function getCampusesCollection() {
  return getDb().collection('campuses')
}

export function findActiveCampuses() {
  return getCampusesCollection().find({ isActive: true }).sort({ name: 1 }).toArray()
}
