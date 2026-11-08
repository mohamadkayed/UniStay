import { getListingsCollection } from '../models/listings.model.js'
import { getReportsCollection } from '../models/reports.model.js'
import { findUserById } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'

// open and in_review both mean an admin hasn't finished with it yet
const ACTIVE_STATUSES = ['open', 'in_review']

// The client says "dorm", and the database's rules say "listing"
const DATABASE_TARGET_TYPES = { dorm: 'listing', user: 'user' }

async function checkTarget(reporter, targetType, targetId) {
  if (targetType === 'user') {
    if (targetId.equals(reporter._id)) throw new AppError('You cannot report yourself.', 400)
    const user = await findUserById(targetId)
    if (!user) throw new AppError('This person does not exist.', 404)
    return
  }

  const listing = await getListingsCollection().findOne({ _id: targetId })
  if (!listing) throw new AppError('This dorm does not exist or was removed.', 404)
  if (listing.owner.equals(reporter._id)) throw new AppError('You cannot report your own listing.', 400)
}

export async function createReport(reporter, { targetType, targetId, reason, details }) {
  const targetObjectId = toObjectId(targetId)
  await checkTarget(reporter, targetType, targetObjectId)

  const reports = getReportsCollection()
  const databaseType = DATABASE_TARGET_TYPES[targetType]
  const existing = await reports.findOne({ reporter: reporter._id, targetType: databaseType, targetId: targetObjectId, status: { $in: ACTIVE_STATUSES } })
  if (existing) throw new AppError('You already reported this, and our admin team is reviewing it.', 409)

  const now = new Date()
  const report = {
    reporter: reporter._id,
    targetType: databaseType,
    targetId: targetObjectId,
    reason,
    details: details || '',
    priority: 'medium',
    status: 'open',
    handledBy: null,
    createdAt: now,
    updatedAt: now,
  }
  const { insertedId } = await reports.insertOne(report)
  return { _id: insertedId, targetType, targetId: targetObjectId, reason, details: report.details, status: report.status, createdAt: now }
}
