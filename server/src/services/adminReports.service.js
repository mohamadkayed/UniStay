import { getListingsCollection } from '../models/listings.model.js'
import { getReportsCollection } from '../models/reports.model.js'
import { getReviewsCollection } from '../models/reviews.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'

const PER_PAGE = 20
// "open" in the tabs means not finished yet: open or in_review
export const ACTIVE_STATUSES = ['open', 'in_review']
const STATUS_FILTERS = { open: { $in: ACTIVE_STATUSES }, resolved: 'resolved', dismissed: 'dismissed' }

// Only the fields the admin needs to recognise the target. Each one has a "name" for the list.
async function findListingTargets(filter) {
  const listings = await getListingsCollection().find(filter).project({ title: 1, owner: 1, status: 1, isHidden: 1, 'location.city': 1 }).toArray()
  const owners = await getUsersCollection().find({ _id: { $in: listings.map((item) => item.owner) } }).project({ fullName: 1, status: 1 }).toArray()
  const ownerById = new Map(owners.map((owner) => [String(owner._id), owner]))
  return listings.map((item) => ({
    _id: item._id, name: item.title, city: item.location?.city || '', status: item.status, isHidden: item.isHidden === true,
    owner: ownerById.get(String(item.owner)) || { _id: item.owner, fullName: 'Deleted user' },
  }))
}

async function findUserTargets(filter) {
  const users = await getUsersCollection().find(filter).project({ fullName: 1, email: 1, role: 1, status: 1 }).toArray()
  return users.map((user) => ({ _id: user._id, name: user.fullName, email: user.email, role: user.role, status: user.status }))
}

async function findReviewTargets(filter) {
  const reviews = await getReviewsCollection().find(filter).project({ comment: 1, overall: 1, student: 1, listing: 1 }).toArray()
  return reviews.map((review) => ({ _id: review._id, name: `${review.overall}★ review`, comment: review.comment, author: review.student, listing: review.listing }))
}

const TARGET_FINDERS = { listing: findListingTargets, user: findUserTargets, review: findReviewTargets }

// Resolves to a Map: target id → summary. A deleted target is simply missing from the Map.
async function loadTargets(targetType, ids) {
  if (ids.length === 0) return new Map()
  const items = await TARGET_FINDERS[targetType]({ _id: { $in: ids } })
  return new Map(items.map((item) => [String(item._id), item]))
}

// How many reports each target has (any status), with one aggregate for the whole page
async function countReportsPerTarget(targetIds) {
  const groups = await getReportsCollection().aggregate([
    { $match: { targetId: { $in: targetIds } } },
    { $group: { _id: '$targetId', count: { $sum: 1 } } },
  ]).toArray()
  return new Map(groups.map((group) => [String(group._id), group.count]))
}

// The reporter, the target and the count for a list of reports, without one query per report
async function describeReports(found) {
  const byType = (type) => found.filter((report) => report.targetType === type).map((report) => report.targetId)
  const [reporters, listings, users, reviews, counts] = await Promise.all([
    getUsersCollection().find({ _id: { $in: found.map((report) => report.reporter) } }).project({ fullName: 1, email: 1, role: 1 }).toArray(),
    loadTargets('listing', byType('listing')),
    loadTargets('user', byType('user')),
    loadTargets('review', byType('review')),
    countReportsPerTarget(found.map((report) => report.targetId)),
  ])
  const reporterById = new Map(reporters.map((user) => [String(user._id), user]))
  const targets = { listing: listings, user: users, review: reviews }

  return found.map((report) => ({
    _id: report._id,
    reason: report.reason,
    details: report.details || '',
    priority: report.priority,
    status: report.status,
    createdAt: report.createdAt,
    resolution: report.resolution || null,
    reporter: reporterById.get(String(report.reporter)) || { _id: report.reporter, fullName: 'Deleted user' },
    targetType: report.targetType,
    target: targets[report.targetType].get(String(report.targetId)) || { _id: report.targetId, name: 'Deleted', isDeleted: true },
    reportsOnTarget: counts.get(String(report.targetId)) || 1,
  }))
}

// query: status (open, resolved, dismissed — default open), targetType (listing, user), page.
// Open reports: oldest first (waiting longest). Closed ones: the latest decision first.
export async function listReports(query) {
  const { page, limit, skip } = readPage(query, PER_PAGE)
  const status = query.status || 'open'
  const filter = { status: STATUS_FILTERS[status] }
  if (query.targetType) filter.targetType = query.targetType
  const sort = status === 'open' ? { createdAt: 1, _id: 1 } : { 'resolution.resolvedAt': -1, _id: -1 }

  const reports = getReportsCollection()
  const [found, total] = await Promise.all([
    reports.find(filter).sort(sort).skip(skip).limit(limit).toArray(),
    reports.countDocuments(filter),
  ])
  return { reports: await describeReports(found), ...pageInfo(total, page, limit) }
}

// One report + how many OTHER reports the same target has (all, and still open: those get the same decision)
export async function getReportDetails(reportId) {
  const report = await getReportsCollection().findOne({ _id: toObjectId(reportId) })
  if (!report) throw new AppError('This report does not exist.', 404)
  const [described] = await describeReports([report])
  const openOthers = await getReportsCollection().countDocuments({
    _id: { $ne: report._id }, targetType: report.targetType, targetId: report.targetId, status: { $in: ACTIVE_STATUSES },
  })
  return { ...described, otherReports: described.reportsOnTarget - 1, openOtherReports: openOthers }
}
