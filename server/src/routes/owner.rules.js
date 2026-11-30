import { body, query } from 'express-validator'
import { pageRules } from '../utils/pagination.js'

// For creating, only the title is needed (a draft can be half done). For editing, every field is optional.
// Each field is checked only when it is sent (its type and range); submitting the listing later checks that nothing is missing.
// Room type and amenities are checked against the database's list in the service (keysToIds).
export function listingRules(isCreate) {
  const title = body('title')
  return [
    (isCreate ? title : title.optional()).isString().withMessage('Enter a title').bail()
      .trim().isLength({ min: 5, max: 120 }).withMessage('Write between 5 and 120 characters'),
    body('description').optional().isString().withMessage('Write the description as text').bail()
      .trim().isLength({ max: 3000 }).withMessage('Write at most 3000 characters'),
    body('propertyType').optional().isString().isIn(['dorm', 'apartment', 'studio']).withMessage('Choose dorm, apartment or studio'),
    // No mixed dorms: every dorm is boys only or girls only
    body('genderPolicy').optional().isString().isIn(['boys', 'girls']).withMessage('Choose boys only or girls only'),
    body('roomType').optional().isString().withMessage('Choose the room type'),
    // The nearest university the owner chose (a campus id). It becomes the first of nearbyCampuses.
    body('university').optional().isString().isMongoId().withMessage('Choose a university from the list'),
    body('amenities').optional().isArray({ max: 20 }).withMessage('Choose the amenities from the list'),
    body('amenities.*').isString().withMessage('Choose the amenities from the list'),

    // A draft may have only part of the location (e.g. no map position yet). Submitting checks it is complete.
    body('location').optional().isObject().withMessage('Enter the location'),
    body('location.address').optional().isString().trim().isLength({ min: 3, max: 200 }).withMessage('Enter the address'),
    body('location.city').optional().isString().trim().isLength({ min: 2, max: 60 }).withMessage('Enter the city'),
    body('location.lat').optional().isFloat({ min: -90, max: 90 }).withMessage('Enter a valid latitude').toFloat(),
    body('location.lng').optional().isFloat({ min: -180, max: 180 }).withMessage('Enter a valid longitude').toFloat(),

    body('rent').optional().isFloat({ gt: 0 }).withMessage('Enter a rent above 0').toFloat(),
    body('deposit').optional().isFloat({ min: 0 }).withMessage('Enter a deposit of 0 or more').toFloat(),
    body('capacity').optional().isInt({ min: 1, max: 20 }).withMessage('Enter between 1 and 20 students').toInt(),
    // Can't be more than the capacity, when both are sent
    body('availableRooms').optional().isInt({ min: 0, max: 20 }).withMessage('Enter between 0 and 20 rooms').bail().toInt()
      .custom((value, { req }) => req.body.capacity === undefined || value <= Number(req.body.capacity)).withMessage('Available rooms cannot be more than the capacity'),
    // Two small extras of the mobile form. Dates are "YYYY-MM-DD".
    body('availableFrom').optional({ values: 'falsy' }).matches(/^\d{4}-\d{2}-\d{2}$/).withMessage('Choose a valid date'),
    body('bathroom').optional().isString().isIn(['private', 'shared']).withMessage('Choose private or shared'),
    body('minLeaseMonths').optional().isInt({ min: 1, max: 24 }).withMessage('Enter between 1 and 24 months').toInt(),

    // extraCosts: [{ name: 'Generator', amount: 60, frequency: 'monthly' }]
    body('extraCosts').optional().isArray({ max: 10 }).withMessage('Add at most 10 extra costs'),
    body('extraCosts.*.name').isString().trim().isLength({ min: 1, max: 40 }).withMessage('Name each extra cost'),
    body('extraCosts.*.amount').isFloat({ min: 0 }).withMessage('Enter an amount of 0 or more').toFloat(),
    body('extraCosts.*.frequency').isString().isIn(['monthly', 'one_time']).withMessage('Choose monthly or one time'),

    body('rules').optional().isArray({ max: 20 }).withMessage('Add at most 20 rules'),
    body('rules.*').isString().trim().isLength({ min: 2, max: 200 }).withMessage('Write each rule in 2 to 200 characters'),
  ]
}

export const statusQueryRules = [
  query('status').optional({ values: 'falsy' }).isString().isIn(['draft', 'pending', 'approved', 'rejected', 'live', 'hidden']).withMessage('Invalid status'),
  query('needsConfirmation').optional({ values: 'falsy' }).isString().isIn(['true', 'false']).withMessage('Use true or false'),
  ...pageRules,
]

export const availabilityRules = [
  body('isAvailable').isBoolean({ strict: true }).withMessage('Choose available or full'),
  body('availableRooms').isInt({ min: 0, max: 20 }).withMessage('Enter between 0 and 20 rooms').toInt(),
]

export const inboxQueryRules = [
  query('status').optional({ values: 'falsy' }).isString().isIn(['pending', 'accepted', 'rejected', 'cancelled']).withMessage('Invalid status'),
  query('listingId').optional({ values: 'falsy' }).isString().isMongoId().withMessage('Invalid listing'),
  ...pageRules,
]

export const answerRules = [
  body('status').isString().isIn(['accepted', 'rejected']).withMessage('Choose accepted or rejected'),
  body('note').optional({ values: 'falsy' }).isString().withMessage('Write the note as text').bail()
    .trim().isLength({ max: 500 }).withMessage('Write at most 500 characters'),
]

export const reviewsQueryRules = [
  query('listingId').optional({ values: 'falsy' }).isString().isMongoId().withMessage('Invalid listing'),
  query('replied').optional({ values: 'falsy' }).isString().isIn(['true', 'false']).withMessage('Use true or false'),
  ...pageRules,
]

// The same limit as the reviews rule in Compass
export const replyRules = [
  body('text').isString().withMessage('Write your reply').bail()
    .trim().isLength({ min: 10, max: 500 }).withMessage('Write between 10 and 500 characters'),
]
