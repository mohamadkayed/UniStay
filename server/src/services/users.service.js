import bcrypt from 'bcryptjs'
import { getCampusesCollection } from '../models/campuses.model.js'
import { findUserById, getUsersCollection, toPublicUser } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { generateToken } from '../utils/generateToken.js'
import { toObjectId } from '../utils/objectId.js'
import { keysToIds, loadKeyMaps } from './listingView.js'
import { toRoommateProfile } from './roommateView.js'

const SALT_ROUNDS = 10

// The database keeps student data in studentProfile. The client expects university, major and year
// at the top, plus "preferences" and "roommateProfile". university is the campus id (one row per campus).
export async function getProfile(user) {
  const { studentProfile, ownerProfile, ...fields } = user
  // An owner's extra fields live in ownerProfile; the client gets them at the top, like a student's
  if (ownerProfile) {
    return { ...fields, bio: ownerProfile.bio || '', contactHours: ownerProfile.contactHours || '', isVerified: ownerProfile.isVerified === true }
  }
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

// The fields only one role has. Everyone can change fullName and phone.
const ROLE_FIELDS = {
  student: ['gender', 'university', 'major', 'year'],
  owner: ['bio', 'contactHours'],
}

// A student sending "bio", or an owner sending "major", is a mistake (or someone testing the API), so it is refused
function checkRoleFields(role, body) {
  const errors = {}
  Object.entries(ROLE_FIELDS).forEach(([fieldRole, fields]) => {
    if (fieldRole === role) return
    fields.forEach((field) => {
      if (body[field] !== undefined) errors[field] = fieldRole === 'student' ? 'Only students can change this field' : 'Only owners can change this field'
    })
  })
  if (Object.keys(errors).length > 0) throw new AppError('Some fields are not allowed for your account.', 400, errors)
}

// Only these fields are read from the body, so sending role, email or status changes nothing.
// "studentProfile.major" changes one field and keeps everything else inside studentProfile.
export async function updateProfile(user, body) {
  checkRoleFields(user.role, body)
  const { fullName, phone, gender, university, major, year, bio, contactHours } = body
  const changes = { fullName, phone }

  if (user.role === 'owner') {
    changes['ownerProfile.bio'] = bio || ''
    changes['ownerProfile.contactHours'] = contactHours || ''
  }

  if (user.role === 'student') {
    changes.gender = gender
    const campusId = toObjectId(university)
    const campus = await getCampusesCollection().findOne({ _id: campusId, isActive: true })
    if (!campus) throw new AppError('Please check the highlighted fields.', 400, { university: 'Choose your university' })

    changes['studentProfile.campus'] = campusId
    changes['studentProfile.major'] = major
    changes['studentProfile.year'] = Number(year)
  }
  return saveChanges(user._id, changes)
}

// The client sends keys ('wifi'); the database stores the ids of the amenities and room types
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
  // compare hashes the typed password and checks it against the stored hash
  const isCorrect = await bcrypt.compare(currentPassword, passwordHash)
  if (!isCorrect) throw new AppError('Your current password is incorrect.', 400)

  // passwordChangedAt makes every older login token stop working (see middleware/auth.js).
  // This device gets a fresh token so the student stays logged in here.
  await saveChanges(user._id, { passwordHash: await bcrypt.hash(newPassword, SALT_ROUNDS), passwordChangedAt: new Date() })
  return { token: generateToken(user) }
}
