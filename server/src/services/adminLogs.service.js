import { getActivityLogsCollection } from '../models/activityLogs.model.js'
import { getCampusesCollection } from '../models/campuses.model.js'
import { getListingsCollection } from '../models/listings.model.js'
import { getReviewsCollection } from '../models/reviews.model.js'
import { getUniversitiesCollection } from '../models/universities.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { pageInfo, readPage } from '../utils/pagination.js'

const LOGS_PER_PAGE = 25

// "2026-11-20" → the first or the last moment of that day (server time), so "to" includes the whole day
function dayStart(text) {
  return new Date(`${text}T00:00:00`)
}
function dayEnd(text) {
  return new Date(`${text}T23:59:59.999`)
}

// query: action, adminId, from, to (dates as "YYYY-MM-DD") → a MongoDB filter
function buildFilter({ action, adminId, from, to }) {
  if (from && to && from > to) throw new AppError('Please check the highlighted fields.', 400, { to: 'The end date is before the start date' })
  const filter = {}
  if (action) filter.action = action
  if (adminId) filter.actor = toObjectId(adminId)
  if (from || to) filter.createdAt = { ...(from && { $gte: dayStart(from) }), ...(to && { $lte: dayEnd(to) }) }
  return filter
}

// The current name of every target on the page: one query per kind of target (not one per entry).
// Resolves to a Map: target id → { name, listingId? }. A deleted target is simply missing.
async function loadTargetNames(entries) {
  const idsOf = (type) => entries.filter((entry) => entry.targetType === type).map((entry) => entry.targetId)
  const find = (collection, type, fields) => (idsOf(type).length ? collection.find({ _id: { $in: idsOf(type) } }).project(fields).toArray() : [])
  const [listings, users, universities, campuses, reviews] = await Promise.all([
    find(getListingsCollection(), 'listing', { title: 1 }),
    find(getUsersCollection(), 'user', { fullName: 1 }),
    find(getUniversitiesCollection(), 'university', { shortName: 1 }),
    find(getCampusesCollection(), 'campus', { name: 1 }),
    find(getReviewsCollection(), 'review', { listing: 1 }),
  ])
  const names = new Map()
  listings.forEach((item) => names.set(String(item._id), { name: item.title }))
  users.forEach((item) => names.set(String(item._id), { name: item.fullName }))
  universities.forEach((item) => names.set(String(item._id), { name: item.shortName }))
  campuses.forEach((item) => names.set(String(item._id), { name: item.name }))
  reviews.forEach((item) => names.set(String(item._id), { listingId: item.listing }))
  return names
}

// Every admin account, for the "Admin" filter
function listAdmins() {
  return getUsersCollection().find({ role: 'admin' }).project({ fullName: 1 }).sort({ fullName: 1 }).toArray()
}

// The activity log, newest first: { logs, admins, total, page, pages }. Read-only: entries are never changed or deleted.
// targetName: the name copied when it happened (details.title / details.name), so it stays right even if the
// listing or user is renamed or deleted later; the current name is only used when nothing was copied.
export async function getLogs(query) {
  const { page, limit, skip } = readPage(query, LOGS_PER_PAGE)
  const filter = buildFilter(query)
  const logs = getActivityLogsCollection()

  const [entries, total, admins] = await Promise.all([
    logs.find(filter).sort({ createdAt: -1, _id: -1 }).skip(skip).limit(limit).toArray(),
    logs.countDocuments(filter),
    listAdmins(),
  ])
  const [actors, targetNames] = await Promise.all([
    getUsersCollection().find({ _id: { $in: entries.map((entry) => entry.actor).filter(Boolean) } }).project({ fullName: 1 }).toArray(),
    loadTargetNames(entries),
  ])
  const actorNames = new Map(actors.map((admin) => [String(admin._id), admin.fullName]))

  return {
    logs: entries.map((entry) => {
      const target = targetNames.get(String(entry.targetId))
      const details = entry.details || {}
      return {
        _id: entry._id,
        action: entry.action,
        targetType: entry.targetType,
        targetId: entry.targetId,
        targetName: details.title || details.name || target?.name || '',
        // A review's page is its listing's reviews, so the client needs the listing id for the link
        ...(target?.listingId && { listingId: target.listingId }),
        details,
        createdAt: entry.createdAt,
        // A deleted admin account still leaves a readable entry
        admin: { _id: entry.actor, fullName: actorNames.get(String(entry.actor)) || 'A former admin' },
      }
    }),
    admins,
    ...pageInfo(total, page, limit),
  }
}
