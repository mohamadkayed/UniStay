import { getDb } from '../config/db.js'

export function getRoomTypesCollection() {
  return getDb().collection('roomTypes')
}

export function findActiveRoomTypes() {
  return getRoomTypesCollection().find({ isActive: true }).sort({ name: 1 }).toArray()
}
