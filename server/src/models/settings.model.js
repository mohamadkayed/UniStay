import { getDb } from '../config/db.js'

export function getSettingsCollection() {
  return getDb().collection('settings')
}

// There is one settings document for the whole platform
export function findSettings() {
  return getSettingsCollection().findOne({})
}
