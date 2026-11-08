import bcrypt from 'bcryptjs'
import { USERS } from './seedData.js'

// Creates the admin, the 2 owners and the student. Returns { admin: id, ownerRana: id, ... }.
export async function seedUsers(db, { password, stamp, campuses, roomTypeIds, amenityIds }) {
  const base = { passwordHash: await bcrypt.hash(password, 10), status: 'active', ...stamp }
  const aub = campuses.find((campus) => campus.name === 'Main Campus')

  const documents = {
    admin: { ...USERS.admin, ...base },
    ownerRana: { ...USERS.ownerRana, ...base, ownerProfile: { phone: USERS.ownerRana.phone, isVerified: true } },
    ownerKarim: { ...USERS.ownerKarim, ...base, ownerProfile: { phone: USERS.ownerKarim.phone, isVerified: true } },
    student: {
      ...USERS.student,
      ...base,
      // walk and flexible are valid under both your current rules and docs/schema-fixes/users.json
      studentProfile: {
        campus: aub._id,
        major: 'Computer Science',
        year: 3,
        budgetMax: 500,
        roomTypes: [roomTypeIds.get('single'), roomTypeIds.get('double')],
        cities: ['Beirut'],
        amenities: [amenityIds.get('wifi'), amenityIds.get('generator')],
        transportMode: 'walk',
        lookingForRoommate: true,
        roommateBudget: 400,
        moveInDate: new Date('2027-02-01'),
        bio: 'Third-year CS student. Quiet on weekdays.',
        habits: { smoking: false, sleepSchedule: 'flexible', cleanliness: 4, guests: false, studyHabits: 'library' },
      },
    },
  }

  const ids = {}
  for (const [name, document] of Object.entries(documents)) {
    const { insertedId } = await db.collection('users').insertOne(document)
    ids[name] = insertedId
  }
  return ids
}
