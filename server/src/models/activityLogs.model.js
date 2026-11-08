import { getDb } from '../config/db.js'

export function getActivityLogsCollection() {
  return getDb().collection('activityLogs')
}
