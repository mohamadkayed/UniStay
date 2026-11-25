import { body } from 'express-validator'

// The validation rules for routes/users.routes.js. They match the forms in client/src/pages/student/profile.

const TRANSPORT_MODES = ['walk', 'service', 'van', 'car']
const SLEEP_SCHEDULES = ['early_bird', 'night_owl', 'flexible']
const STUDY_HABITS = ['quiet_room', 'with_music', 'library', 'group']
const MAX_BIO_LENGTH = 300
const MAX_CONTACT_HOURS_LENGTH = 100

const isStudent = (value, { req }) => req.user.role === 'student'
const isOwner = (value, { req }) => req.user.role === 'owner'
const isNumber = (value) => typeof value === 'number'

// A list of texts. Anything else, like a list of objects, is refused.
const textListRule = (name, message) => body(name).optional().isArray().withMessage(message).bail()
  .custom((list) => list.every((item) => typeof item === 'string')).withMessage(message)

export const profileRules = [
  body('fullName').isString().withMessage('Enter your full name').bail()
    .trim().isLength({ min: 3 }).withMessage('Enter your full name'),
  body('phone').isString().withMessage('Enter an 8-digit Lebanese number').bail()
    .matches(/^\d{8}$/).withMessage('Enter an 8-digit Lebanese number'),
  // Only a student has these four. Sending them as an owner is refused in users.service.js.
  body('gender').if(isStudent).isString().isIn(['male', 'female']).withMessage('Choose your gender'),
  body('university').if(isStudent).isString().isMongoId().withMessage('Choose your university'),
  body('major').if(isStudent).isString().withMessage('Enter your major').bail()
    .trim().notEmpty().withMessage('Enter your major'),
  body('year').if(isStudent).custom(isNumber).withMessage('Choose your year').bail()
    .isInt({ min: 1, max: 5 }).withMessage('Choose your year'),
  // Only an owner has these two. Both may be empty.
  body('bio').if(isOwner).optional({ values: 'falsy' }).isString().withMessage('Enter your bio as text').bail()
    .trim().isLength({ max: MAX_BIO_LENGTH }).withMessage(`Keep your bio under ${MAX_BIO_LENGTH} characters`),
  body('contactHours').if(isOwner).optional({ values: 'falsy' }).isString().withMessage('Enter your contact hours as text').bail()
    .trim().isLength({ max: MAX_CONTACT_HOURS_LENGTH }).withMessage(`Keep it under ${MAX_CONTACT_HOURS_LENGTH} characters`),
]

export const preferencesRules = [
  body('maxBudget').custom((value) => isNumber(value) && value > 0).withMessage('Enter a budget above 0'),
  body('transportMode').isString().isIn(TRANSPORT_MODES).withMessage('Choose how you get to campus'),
  textListRule('roomTypes', 'Choose from the room types'),
  textListRule('cities', 'Choose from the cities'),
  textListRule('amenities', 'Choose from the amenities'),
]

// While looking for a roommate each answer is required. With the toggle off, the form may send it empty.
const roommateAnswer = (name, isValid, message) => body(name).custom((value, { req }) => {
  if (!value && req.body.lookingForRoommate !== true) return true
  return isValid(value)
}).withMessage(message)

export const isDateFromToday = (value) => {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value) || Number.isNaN(Date.parse(value))) return false
  return value >= new Date().toISOString().slice(0, 10)
}

const isBooleanOrMissing = (value) => value === undefined || typeof value === 'boolean'

export const roommateProfileRules = [
  body('lookingForRoommate').custom((value) => typeof value === 'boolean').withMessage('Choose yes or no'),
  roommateAnswer('budget', (value) => isNumber(value) && value > 0, 'Enter a budget above 0'),
  roommateAnswer('moveInDate', isDateFromToday, 'The move-in date cannot be in the past'),
  roommateAnswer('sleepSchedule', (value) => SLEEP_SCHEDULES.includes(value), 'Choose your sleep schedule'),
  roommateAnswer('cleanliness', (value) => Number.isInteger(value) && value >= 1 && value <= 5, 'Rate your cleanliness'),
  roommateAnswer('studyHabits', (value) => STUDY_HABITS.includes(value), 'Choose your study habits'),
  body('smoking').custom(isBooleanOrMissing).withMessage('Choose yes or no'),
  body('guests').custom(isBooleanOrMissing).withMessage('Choose yes or no'),
  body('bio').optional({ values: 'falsy' }).isString().withMessage('Enter your bio as text').bail()
    .isLength({ max: MAX_BIO_LENGTH }).withMessage(`Keep your bio under ${MAX_BIO_LENGTH} characters`),
]

export const passwordRules = [
  body('currentPassword').isString().notEmpty().withMessage('Enter your current password'),
  body('newPassword').isString().withMessage('Password is required').bail()
    .isLength({ min: 8 }).withMessage('Password must be at least 8 characters')
    .matches(/[a-zA-Z]/).withMessage('Password must contain at least one letter')
    .matches(/\d/).withMessage('Password must contain at least one number')
    .custom((value, { req }) => value !== req.body.currentPassword).withMessage('The new password must be different'),
]
