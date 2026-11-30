import { getReportsCollection } from '../models/reports.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { setListingVisibility } from './adminFreshness.service.js'
import { ACTIVE_STATUSES, getReportDetails } from './adminReports.service.js'
import { setUserStatus } from './adminUserStatus.service.js'
import { logAction } from './log.service.js'
import { notifySafely } from './notification.service.js'

// Which actions make sense for each kind of target. For a listing, "suspend" means its owner.
export const ACTIONS_FOR_TARGET = {
  listing: ['none', 'warn', 'hide_listing', 'suspend_user'],
  user: ['none', 'warn', 'suspend_user'],
  review: ['none', 'warn'],
}

// The person responsible for the target: the listing's owner, the user, or the review's author
function responsibleUserId(report) {
  if (report.targetType === 'listing') return report.target.owner._id
  if (report.targetType === 'user') return report.target._id
  return report.target.author
}

// Runs the real change. Each one reuses the code of its own screen, so the rules are the same everywhere:
// hiding = screen 34 (owner notified + listing_hidden log), suspending = screen 31 (can't suspend yourself or an admin,
// listings hidden, email + user_suspended log).
async function runAction(admin, report, action, note) {
  if (action === 'warn') {
    const title = report.targetType === 'listing' ? `Warning from the UniStay team about "${report.target.name}"` : 'Warning from the UniStay team'
    await notifySafely(responsibleUserId(report), 'system', title, note, '/notifications')
  }
  if (action === 'hide_listing') await setListingVisibility(admin, String(report.target._id), { isHidden: true, reason: note })
  if (action === 'suspend_user') await setUserStatus(admin, String(responsibleUserId(report)), { status: 'suspended', reason: note })
}

// status: 'resolved' (action runs) or 'dismissed' (no problem found, action must be 'none').
// Every OTHER open report on the same target gets the same decision: it is the same problem, so it needs one decision.
// Otherwise the next admin would open the same case again, warn or suspend twice, and those reporters would wait forever.
// Resolves to { status, action, reportsClosed }
export async function decideReport(admin, reportId, { status, action = 'none', note = '' }) {
  const report = await getReportDetails(reportId)
  if (!ACTIVE_STATUSES.includes(report.status)) throw new AppError(`This report is already ${report.status}.`, 400)
  if (report.target.isDeleted && action !== 'none') throw new AppError('The reported item no longer exists. Choose "No action".', 400)
  if (status === 'dismissed' && action !== 'none') throw new AppError('A dismissed report can\'t have an action. Choose "No action" or resolve it.', 400)
  if (!ACTIONS_FOR_TARGET[report.targetType].includes(action)) throw new AppError(`"${action}" can't be used on a ${report.targetType}.`, 400)

  const trimmed = note.trim()
  // The change first: if it is refused (e.g. the user is an admin), the reports stay open and nothing half-done is saved
  await runAction(admin, report, action, trimmed)

  const now = new Date()
  const sameTarget = { targetType: report.targetType, targetId: toObjectId(String(report.target._id)), status: { $in: ACTIVE_STATUSES } }
  const closing = await getReportsCollection().find(sameTarget).project({ reporter: 1 }).toArray()
  await getReportsCollection().updateMany(sameTarget, {
    $set: { status, handledBy: admin._id, resolution: { action, note: trimmed, resolvedAt: now }, updatedAt: now },
  })

  // Each reporter once, even if they somehow have two reports here. They are not told what was done to the other person.
  const reporterIds = [...new Map(closing.map((item) => [String(item.reporter), item.reporter])).values()]
  const message = status === 'resolved'
    ? `Thank you. An admin reviewed your report about "${report.target.name}" and took action.`
    : `An admin reviewed your report about "${report.target.name}" and did not find a problem.`
  for (const reporterId of reporterIds) {
    await notifySafely(reporterId, 'system', 'Your report was reviewed', message, '/notifications')
  }

  await logAction(admin._id, status === 'resolved' ? 'report_resolved' : 'report_dismissed', 'report', report._id, {
    title: report.target.name,
    action,
    ...(trimmed && { note: trimmed }),
    ...(closing.length > 1 && { reports: closing.length }),
  })
  return { status, action, reportsClosed: closing.length }
}
