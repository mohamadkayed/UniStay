import bcrypt from 'bcryptjs'
import { getCampusesCollection } from '../models/campuses.model.js'
import { findUserById, getUsersCollection, toPublicUser } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { toObjectId } from '../utils/objectId.js'
import { loadKeyMaps } from './listingView.js'

const SALT_ROUNDS = 10

// A date → the "YYYY-MM-DD" text a date input needs
function toDateText(date) {
  return date ? date.toISOString().slice(0, 10) : ''
}

// studentProfile → the "roommateProfile" the client expects
export function toRoommateProfile(studentProfile) {
  const habits = studentProfile.habits || {}
  return {
    lookingForRoommate: studentProfile.lookingForRoommate || false,
    budget: studentProfile.roommateBudget,
    moveInDate: toDateText(studentProfile.moveInDate),
    sleepSchedule: habits.sleepSchedule,
    cleanliness: habits.cleanliness,
    smoking: habits.smoking || false,
    guests: habits.guests || false,
    studyHabits: habits.studyHabits,
    bio: studentProfile.bio || '',
  }
}

// The database keeps student data in studentProfile. The client expects university, major and year
// at the top, plus "preferences" and "roommateProfile". university is the campus id (one row per campus).
export async function getProfile(user) {
  const { studentProfile, ownerProfile, ...fields } = user // eslint-disable-line no-unused-vars
  if (!studentProfile) return fields

  const { roomTypes, amenities } = await loadKeyMaps()

  return {
    ...fields,
    university: studentProfile.campus,
    major: studentProfile.major,
    year: studentProfile.year,
    preferences: {
      maxBudget: studentProfile.budgetMax,
      roomTypes: (studentProfile.roomTypes || []).map((id) => roomTypes.idToKey.get(id.toString())).filter(Boolean),
      cities: studentProfile.cities || [],
      amenities: (studentProfile.amenities || []).map((id) => amenities.idToKey.get(id.toString())).filter(Boolean),
      transportMode: studentProfile.transportMode,
    },
    roommateProfile: toRoommateProfile(studentProfile),
  }
}

// Saves the changes and returns the updated user in the shape the client expects
async function saveChanges(userId, changes, fieldsToRemove = {}) {
  const update = { $set: { ...changes, updatedAt: new Date() } }
  if (Object.keys(fieldsToRemove).length > 0) update.$unset = fieldsToRemove

  const user = await getUsersCollection().findOneAndUpdate({ _id: userId }, update, { returnDocument: 'after' })
  return getProfile(toPublicUser(user))
}

// Only these fields are read from the body, so sending role, email or status changes nothing.
// "studentProfile.major" changes one field and keeps everything else inside studentProfile.
export async function updateProfile(user, { fullName, phone, gender, university, major, year }) {
  const changes = { fullName, phone, gender }

  if (user.role === 'student') {
    const campusId = toObjectId(university)
    const campus = await getCampusesCollection().findOne({ _id: campusId, isActive: true })
    if (!campus) throw new AppError('Please check the highlighted fields.', 400, { university: 'Choose your university' })

    changes['studentProfile.campus'] = campusId
    changes['studentProfile.major'] = major
    changes['studentProfile.year'] = Number(year)
  }
  return saveChanges(user._id, changes)
}

// Turns keys like 'wifi' into ids. A key that doesn't exist is an error, not something to skip silently.
function keysToIds(keys, keyToId, field) {
  return keys.map((key) => {
    const id = keyToId.get(key)
    if (!id) throw new AppError('Please check the highlighted fields.', 400, { [field]: `Unknown value: ${key}` })
    return id
  })
}

export async function updatePreferences(user, { maxBudget, roomTypes = [], cities = [], amenities = [], transportMode }) {
  const keyMaps = await loadKeyMaps()
  return saveChanges(user._id, {
    'studentProfile.budgetMax': Number(maxBudget),
    'studentProfile.roomTypes': keysToIds(roomTypes, keyMaps.roomTypes.keyToId, 'roomTypes'),
    'studentProfile.cities': cities,
    'studentProfile.amenities': keysToIds(amenities, keyMaps.amenities.keyToId, 'amenities'),
    'studentProfile.transportMode': transportMode,
  })
}

// With the toggle off, the form sends empty values like cleanliness: 0, which the database rules refuse.
// So an empty value removes the field instead of saving it.
export async function updateRoommateProfile(user, body) {
  const values = {
    'studentProfile.roommateBudget': Number(body.budget) || null,
    'studentProfile.moveInDate': body.moveInDate ? new Date(`${body.moveInDate}T00:00:00.000Z`) : null,
    'studentProfile.habits.sleepSchedule': body.sleepSchedule || null,
    'studentProfile.habits.cleanliness': Number(body.cleanliness) || null,
    'studentProfile.habits.studyHabits': body.studyHabits || null,
    'studentProfile.bio': body.bio || null,
  }

  const changes = {
    'studentProfile.lookingForRoommate': body.lookingForRoommate,
    'studentProfile.habits.smoking': body.smoking === true,
    'studentProfile.habits.guests': body.guests === true,
  }
  const fieldsToRemove = {}
  Object.entries(values).forEach(([field, value]) => {
    if (value === null) fieldsToRemove[field] = ''
    else changes[field] = value
  })
  return saveChanges(user._id, changes, fieldsToRemove)
}

export async function changePassword(user, { currentPassword, newPassword }) {
  // req.user has no password hash, so read it again from the database
  const { passwordHash } = await findUserById(user._id)
  const isCorrect = await bcrypt.compare(currentPassword, passwordHash)
  if (!isCorrect) throw new AppError('Your current password is incorrect.', 400)

  return saveChanges(user._id, { passwordHash: await bcrypt.hash(newPassword, SALT_ROUNDS) })
}
