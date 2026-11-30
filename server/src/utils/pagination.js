import { query } from 'express-validator'

const MAX_LIMIT = 50

// ?page=2&limit=10 → { page: 2, limit: 10, skip: 10 }. skip = how many to jump over to reach this page.
// The limit has a maximum, so nobody can ask for a million items at once.
export function readPage(queryParams, defaultLimit) {
  const page = Math.max(1, Number(queryParams.page) || 1)
  const limit = Math.min(Math.max(1, Number(queryParams.limit) || defaultLimit), MAX_LIMIT)
  return { page, limit, skip: (page - 1) * limit }
}

// What every paginated answer has besides the items: how many in total, this page, and how many pages
export function pageInfo(total, page, limit) {
  const pages = Math.max(1, Math.ceil(total / limit))
  return { total, page, pages, limit, totalPages: pages }
}

// How many documents have each value of a field, for the tabs ("Pending 3"), counted by MongoDB.
// Every value starts at 0, and "all" is the total: { all: 5, pending: 3, accepted: 2, ... }
export async function countByField(collection, match, field, values) {
  const groups = await collection.aggregate([{ $match: match }, { $group: { _id: `$${field}`, count: { $sum: 1 } } }]).toArray()
  const counts = Object.fromEntries(values.map((value) => [value, 0]))
  groups.forEach(({ _id, count }) => { if (_id in counts) counts[_id] = count })
  counts.all = groups.reduce((sum, group) => sum + group.count, 0)
  return counts
}

// The rules for ?page and ?limit, added to the route rules of every paginated list
export const pageRules = [
  query('page').optional({ values: 'falsy' }).isInt({ min: 1 }).withMessage('Invalid page'),
  query('limit').optional({ values: 'falsy' }).isInt({ min: 1, max: MAX_LIMIT }).withMessage(`Choose 1 to ${MAX_LIMIT} per page`),
]
