import { getDb } from '../config/db.js'

export function getCostEstimatesCollection() {
  return getDb().collection('costEstimates')
}
