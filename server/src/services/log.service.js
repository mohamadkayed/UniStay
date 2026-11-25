import { getActivityLogsCollection } from '../models/activityLogs.model.js'
import { AppError } from '../utils/AppError.js'

// Every admin action that changes data. The client has the same list with readable labels (LOG_ACTIONS).
export const LOG_ACTIONS = [
  'listing_approved', 'listing_rejected', 'listing_hidden', 'listing_unhidden', 'owner_reminded',
  'user_suspended', 'user_reactivated', 'owner_verified', 'owner_rejected',
  'report_resolved', 'report_dismissed', 'review_hidden', 'review_restored',
  'university_created', 'university_updated',
]

// Writes one entry to the activity log (the "activityLogs" collection).
// Every admin service calls this after it changes something, so the log shows who did what and when.
// details: extra facts worth keeping, e.g. { reason: 'Fake photos', title: 'Sunny Hamra Studio' }.
// The title is copied so the log stays readable even if the listing is deleted later.
export async function logAction(adminId, action, targetType, targetId, details = {}) {
  // A typo in an action name is a bug in our code, so it fails loudly instead of saving a bad entry
  if (!LOG_ACTIONS.includes(action)) throw new AppError(`Unknown log action: ${action}`, 500)

  const now = new Date()
  await getActivityLogsCollection().insertOne({
    actor: adminId,
    actorType: 'admin',
    action,
    targetType,
    targetId,
    details,
    createdAt: now,
    updatedAt: now,
  })
}
