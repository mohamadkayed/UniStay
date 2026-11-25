import { body, param, query } from 'express-validator'
import { LOG_ACTIONS } from '../services/log.service.js'
import { pageRules } from '../utils/pagination.js'

const REASON_MIN = 5
const REASON_MAX = 500

// :id must be a real MongoDB id, otherwise 400 before any database work
export const idRule = param('id').isMongoId().withMessage('Invalid id')

// :userId in the verification routes
export const userIdRule = param('userId').isMongoId().withMessage('Invalid user id')

// PATCH /api/admin/verifications/:userId { status, note }. The owner reads the note, so a rejection needs one.
export const verificationDecisionRules = [
  userIdRule,
  body('status').isIn(['approved', 'rejected']).withMessage('Choose approved or rejected'),
  body('note')
    .if(body('status').equals('rejected'))
    .isString().trim().isLength({ min: REASON_MIN, max: REASON_MAX })
    .withMessage(`Tell the owner why (${REASON_MIN} to ${REASON_MAX} characters)`),
  body('note').optional().isString().isLength({ max: REASON_MAX }).withMessage(`The note is too long (${REASON_MAX} characters max)`),
]

// GET /api/admin/users?search=&role=&status=&page=
export const listUsersRules = [
  query('search').optional().isString().trim().isLength({ max: 100 }).withMessage('Search is too long (100 characters max)'),
  query('role').optional({ values: 'falsy' }).isIn(['student', 'owner', 'admin']).withMessage('Invalid role'),
  query('status').optional({ values: 'falsy' }).isIn(['active', 'suspended', 'unverified']).withMessage('Invalid status'),
  ...pageRules,
]

// PATCH /api/admin/users/:id/status { status, reason }. A reason is required only to suspend.
export const userStatusRules = [
  idRule,
  body('status').isIn(['active', 'suspended']).withMessage('Choose active or suspended'),
  body('reason')
    .if(body('status').equals('suspended'))
    .isString().trim().isLength({ min: REASON_MIN, max: REASON_MAX })
    .withMessage(`Write a reason (${REASON_MIN} to ${REASON_MAX} characters)`),
  body('reason').optional().isString().isLength({ max: REASON_MAX }).withMessage(`The reason is too long (${REASON_MAX} characters max)`),
]

const MESSAGE_MAX = 1000 // the same as adminFeedback.message in the Compass schema

// PATCH /api/admin/listings/:id/review { decision, message }. The owner reads the message, so a rejection needs one.
export const listingReviewRules = [
  idRule,
  body('decision').isIn(['approved', 'rejected']).withMessage('Choose approved or rejected'),
  body('message')
    .if(body('decision').equals('rejected'))
    .isString().trim().isLength({ min: REASON_MIN, max: MESSAGE_MAX })
    .withMessage(`Tell the owner what to fix (${REASON_MIN} to ${MESSAGE_MAX} characters)`),
  body('message').optional().isString().isLength({ max: MESSAGE_MAX }).withMessage(`The message is too long (${MESSAGE_MAX} characters max)`),
]

const MAX_REMIND = 50 // one page of the stale list at most

// POST /api/admin/listings/remind { listingIds: [...] }
export const remindRules = [
  body('listingIds').isArray({ min: 1, max: MAX_REMIND }).withMessage(`Choose 1 to ${MAX_REMIND} listings`),
  body('listingIds.*').isMongoId().withMessage('Invalid listing id'),
]

// PATCH /api/admin/listings/:id/visibility and /api/admin/reviews/:id/visibility { isHidden, reason }.
// Hiding needs a reason: the owner (listing) or the student (review) reads it.
export const visibilityRules = [
  idRule,
  body('isHidden').isBoolean({ strict: true }).withMessage('isHidden must be true or false'),
  body('reason')
    .if(body('isHidden').equals('true'))
    .isString().trim().isLength({ min: REASON_MIN, max: REASON_MAX })
    .withMessage(`Write a reason (${REASON_MIN} to ${REASON_MAX} characters)`),
  body('reason').optional().isString().isLength({ max: REASON_MAX }).withMessage(`The reason is too long (${REASON_MAX} characters max)`),
]

// GET /api/admin/reports?status=&targetType=&page=
export const listReportsRules = [
  query('status').optional({ values: 'falsy' }).isIn(['open', 'resolved', 'dismissed']).withMessage('Invalid status'),
  query('targetType').optional({ values: 'falsy' }).isIn(['listing', 'user', 'review']).withMessage('Invalid target type'),
  ...pageRules,
]

// PATCH /api/admin/reports/:id { status, action, note }. An action that changes something needs a note:
// it is the warning text, the hiding reason or the suspension reason the person reads.
const ACTIONS_WITH_NOTE = ['warn', 'hide_listing', 'suspend_user']
export const reportDecisionRules = [
  idRule,
  body('status').isIn(['resolved', 'dismissed']).withMessage('Choose resolved or dismissed'),
  body('action').optional().isIn(['none', ...ACTIONS_WITH_NOTE]).withMessage('Invalid action'),
  body('note')
    .if(body('action').isIn(ACTIONS_WITH_NOTE))
    .isString().trim().isLength({ min: REASON_MIN, max: REASON_MAX })
    .withMessage(`Write what the person will read (${REASON_MIN} to ${REASON_MAX} characters)`),
  body('note').optional().isString().isLength({ max: REASON_MAX }).withMessage(`The note is too long (${REASON_MAX} characters max)`),
]

// GET /api/admin/reviews?visibility=&maxRating=&listingId=&page=
export const listReviewsRules = [
  query('visibility').optional({ values: 'falsy' }).isIn(['visible', 'hidden']).withMessage('Invalid visibility'),
  query('maxRating').optional({ values: 'falsy' }).isInt({ min: 1, max: 5 }).withMessage('Choose 1 to 5 stars').toInt(),
  query('listingId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid listing id'),
  ...pageRules,
]

// Lebanon only: a pin outside this box is a typo (often lat and lng swapped), not a real campus
const LAT_RANGE = { min: 33.0, max: 34.7 }
const LNG_RANGE = { min: 35.0, max: 36.7 }

// POST /api/admin/universities and PUT /api/admin/universities/:id
export const universityRules = [
  body('name').isString().trim().isLength({ min: 3, max: 100 }).withMessage('Enter the university name (3 to 100 characters)'),
  body('shortName').isString().trim().toUpperCase().matches(/^[A-Z]{2,10}$/).withMessage('2 to 10 letters, e.g. LIU'),
]
export const universityUpdateRules = [
  idRule,
  ...universityRules,
  body('isActive').isBoolean({ strict: true }).withMessage('isActive must be true or false'),
]

// POST /api/admin/universities/:id/campuses and PUT /api/admin/campuses/:id
export const campusRules = [
  idRule,
  body('name').isString().trim().isLength({ min: 2, max: 60 }).withMessage('Enter the campus name (2 to 60 characters)'),
  body('city').isString().trim().isLength({ min: 2, max: 40 }).withMessage('Enter the city (2 to 40 characters)'),
  body('lat').isFloat(LAT_RANGE).withMessage(`Latitude in Lebanon is between ${LAT_RANGE.min} and ${LAT_RANGE.max}`).toFloat(),
  body('lng').isFloat(LNG_RANGE).withMessage(`Longitude in Lebanon is between ${LNG_RANGE.min} and ${LNG_RANGE.max}`).toFloat(),
]
export const campusUpdateRules = [
  ...campusRules,
  body('isActive').isBoolean({ strict: true }).withMessage('isActive must be true or false'),
]

// GET /api/admin/logs?action=&adminId=&from=&to=&page=. Dates as "YYYY-MM-DD" (what a date input sends).
export const listLogsRules = [
  query('action').optional({ values: 'falsy' }).isIn(LOG_ACTIONS).withMessage('Invalid action'),
  query('adminId').optional({ values: 'falsy' }).isMongoId().withMessage('Invalid admin id'),
  query('from').optional({ values: 'falsy' }).isISO8601({ strict: true }).matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Use a date like 2026-11-20'),
  query('to').optional({ values: 'falsy' }).isISO8601({ strict: true }).matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Use a date like 2026-11-20'),
  ...pageRules,
]
