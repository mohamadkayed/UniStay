import { getCampusesCollection } from '../models/campuses.model.js'
import { getListingsCollection } from '../models/listings.model.js'
import { getUniversitiesCollection } from '../models/universities.model.js'
import { getUsersCollection } from '../models/users.model.js'
import { AppError } from '../utils/AppError.js'
import { escapeRegex } from '../utils/escapeRegex.js'
import { toObjectId } from '../utils/objectId.js'
import { logAction } from './log.service.js'

const DUPLICATE_KEY_CODE = 11000

// How many students and listings point to each campus: one aggregate each for all campuses
async function countPerCampus() {
  const [students, listings] = await Promise.all([
    getUsersCollection().aggregate([
      { $match: { 'studentProfile.campus': { $exists: true } } },
      { $group: { _id: '$studentProfile.campus', count: { $sum: 1 } } },
    ]).toArray(),
    // A listing can be near several campuses, so $unwind makes one row per (listing, campus)
    getListingsCollection().aggregate([
      { $unwind: '$nearbyCampuses' },
      { $group: { _id: '$nearbyCampuses.campus', count: { $sum: 1 } } },
    ]).toArray(),
  ])
  const toMap = (groups) => new Map(groups.map((group) => [String(group._id), group.count]))
  return { students: toMap(students), listings: toMap(listings) }
}

// Every university (active or not) with its campuses and their counts, for the admin table
export async function listUniversitiesForAdmin() {
  const [universities, campuses, counts] = await Promise.all([
    getUniversitiesCollection().find().sort({ name: 1 }).toArray(),
    getCampusesCollection().find().sort({ name: 1 }).toArray(),
    countPerCampus(),
  ])
  return universities.map((university) => ({
    _id: university._id,
    name: university.name,
    shortName: university.shortName,
    isActive: university.isActive,
    campuses: campuses.filter((campus) => campus.university.equals(university._id)).map((campus) => ({
      _id: campus._id,
      name: campus.name,
      city: campus.city,
      lat: campus.location?.lat,
      lng: campus.location?.lng,
      isActive: campus.isActive,
      studentsCount: counts.students.get(String(campus._id)) || 0,
      listingsCount: counts.listings.get(String(campus._id)) || 0,
    })),
  }))
}

// Same name, ignoring capitals ("liu" = "LIU"). The unique indexes in Compass are the final guard (two admins at once).
async function checkUniversityIsNew({ name, shortName }, exceptId) {
  const sameName = (value) => ({ $regex: `^${escapeRegex(value)}$`, $options: 'i' })
  const existing = await getUniversitiesCollection().findOne({
    _id: { $ne: exceptId },
    $or: [{ name: sameName(name) }, { shortName: sameName(shortName) }],
  })
  if (!existing) return
  const field = existing.name.toLowerCase() === name.toLowerCase() ? 'name' : 'shortName'
  throw new AppError('Please check the highlighted fields.', 409, { [field]: 'Another university already uses this' })
}

async function checkCampusIsNew(universityId, name, exceptId) {
  const existing = await getCampusesCollection().findOne({ _id: { $ne: exceptId }, university: universityId, name: { $regex: `^${escapeRegex(name)}$`, $options: 'i' } })
  if (existing) throw new AppError('Please check the highlighted fields.', 409, { name: 'This university already has a campus with this name' })
}

// Runs an insert or update; a unique index error becomes the same friendly 409
async function saveSafely(save, field) {
  try {
    return await save()
  } catch (error) {
    if (error.code === DUPLICATE_KEY_CODE) throw new AppError('Please check the highlighted fields.', 409, { [field]: 'This is already used' })
    throw error
  }
}

// body: { name, shortName }. A new university starts active, with no campus yet (students can't pick it until it has one).
export async function createUniversity(admin, { name, shortName }) {
  await checkUniversityIsNew({ name, shortName })
  const now = new Date()
  const university = { name, shortName, isActive: true, createdAt: now, updatedAt: now }
  const { insertedId } = await saveSafely(() => getUniversitiesCollection().insertOne(university), 'name')
  await logAction(admin._id, 'university_created', 'university', insertedId, { title: name })
  return { _id: insertedId, ...university, campuses: [] }
}

// body: { name, shortName, isActive }. There is no delete: students and listings keep pointing to its campuses,
// so deactivating only removes it from the choices.
export async function updateUniversity(admin, universityId, { name, shortName, isActive }) {
  const id = toObjectId(universityId)
  const university = await getUniversitiesCollection().findOne({ _id: id })
  if (!university) throw new AppError('This university does not exist.', 404)
  await checkUniversityIsNew({ name, shortName }, id)
  await saveSafely(() => getUniversitiesCollection().updateOne({ _id: id }, { $set: { name, shortName, isActive, updatedAt: new Date() } }), 'name')
  await logAction(admin._id, 'university_updated', 'university', id, { title: name, ...(isActive !== university.isActive && { change: isActive ? 'activated' : 'deactivated' }) })
  return { _id: id, name, shortName, isActive }
}

// body: { name, city, lat, lng }
export async function createCampus(admin, universityId, { name, city, lat, lng }) {
  const university = await getUniversitiesCollection().findOne({ _id: toObjectId(universityId) })
  if (!university) throw new AppError('This university does not exist.', 404)
  await checkCampusIsNew(university._id, name)
  const now = new Date()
  const campus = { university: university._id, name, city, location: { lat, lng }, isActive: true, createdAt: now, updatedAt: now }
  const { insertedId } = await saveSafely(() => getCampusesCollection().insertOne(campus), 'name')
  await logAction(admin._id, 'university_created', 'campus', insertedId, { title: `${university.shortName} – ${name}` })
  return { _id: insertedId, ...campus }
}

// body: { name, city, lat, lng, isActive }. Moving the pin changes every "X km from campus" from now on.
export async function updateCampus(admin, campusId, { name, city, lat, lng, isActive }) {
  const id = toObjectId(campusId)
  const campus = await getCampusesCollection().findOne({ _id: id })
  if (!campus) throw new AppError('This campus does not exist.', 404)
  await checkCampusIsNew(campus.university, name, id)
  await saveSafely(() => getCampusesCollection().updateOne({ _id: id }, { $set: { name, city, location: { lat, lng }, isActive, updatedAt: new Date() } }), 'name')
  const university = await getUniversitiesCollection().findOne({ _id: campus.university }, { projection: { shortName: 1 } })
  await logAction(admin._id, 'university_updated', 'campus', id, {
    title: `${university?.shortName || ''} – ${name}`,
    ...(isActive !== campus.isActive && { change: isActive ? 'activated' : 'deactivated' }),
  })
  return { _id: id, name, city, lat, lng, isActive }
}
