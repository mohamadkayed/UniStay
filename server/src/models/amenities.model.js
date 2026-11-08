import { getDb } from '../config/db.js'

export function getAmenitiesCollection() {
  return getDb().collection('amenities')
}

export function findActiveAmenities() {
  return getAmenitiesCollection().find({ isActive: true }).sort({ name: 1 }).toArray()
}
