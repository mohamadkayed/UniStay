import { getDb } from '../config/db.js'

export function getReportsCollection() {
  return getDb().collection('reports')
}
