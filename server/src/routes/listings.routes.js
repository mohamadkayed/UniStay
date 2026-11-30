import { Router } from 'express'
import { body, query } from 'express-validator'
import * as listingsController from '../controllers/listings.controller.js'
import * as reviewsController from '../controllers/reviews.controller.js'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'
import { pageRules } from '../utils/pagination.js'

const router = Router()

// Every filter is optional, and an empty one counts as not sent
const optionalQuery = (name) => query(name).optional({ values: 'falsy' })

const searchRules = [
  optionalQuery('university').isMongoId().withMessage('Invalid university'),
  optionalQuery('city').isString().withMessage('Invalid city'),
  optionalQuery('minRent').isFloat({ min: 0 }).withMessage('Enter a rent of 0 or more'),
  optionalQuery('maxRent').isFloat({ min: 0 }).withMessage('Enter a rent of 0 or more'),
  optionalQuery('roomType').isString().withMessage('Invalid room type'),
  // No mixed dorms: boys only or girls only
  optionalQuery('gender').isString().isIn(['boys', 'girls']).withMessage('Invalid gender'),
  // Max true monthly cost, and max distance from the chosen university
  optionalQuery('maxTotal').isFloat({ min: 0 }).withMessage('Enter an amount of 0 or more'),
  optionalQuery('maxDistanceKm').isFloat({ min: 0 }).withMessage('Enter a distance of 0 or more'),
  optionalQuery('amenities').isString().withMessage('Invalid amenities'),
  optionalQuery('sort').isString().isIn(['price_asc', 'price_desc', 'newest', 'distance', 'total_asc', 'rating']).withMessage('Invalid sort'),
  optionalQuery('page').isInt({ min: 1 }).withMessage('Invalid page'),
  optionalQuery('limit').isInt({ min: 1 }).withMessage('Invalid limit'),
  // Full dorms are hidden unless the search asks for them
  optionalQuery('showFull').isIn(['true', 'false']).withMessage('Use true or false'),
]

// A real whole number from 1 to 5, not text like "5"
const isStars = (value) => Number.isInteger(value) && value >= 1 && value <= 5
const categoryRule = (name) => body(name).optional().custom(isStars).withMessage('Choose from 1 to 5 stars')

// The same rules as client/src/pages/dorms/WriteReview.jsx
const reviewRules = [
  body('rating').custom(isStars).withMessage('Choose an overall rating'),
  categoryRule('cleanliness'),
  categoryRule('value'),
  categoryRule('location'),
  categoryRule('owner'),
  body('stayedIn').optional({ values: 'falsy' }).isString().isLength({ max: 40 }).withMessage('Keep it under 40 characters'),
  body('comment').isString().withMessage('Write at least 20 characters').bail()
    .trim().isLength({ min: 20, max: 500 }).withMessage('Write between 20 and 500 characters'),
]

router.get('/', searchRules, validate, listingsController.searchDorms)
router.get('/:id', listingsController.getDorm)
router.get('/:id/reviews', pageRules, validate, reviewsController.getReviews)
router.post('/:id/reviews', auth, requireRole('student'), reviewRules, validate, reviewsController.createReview)

export default router
