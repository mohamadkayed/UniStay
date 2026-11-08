import bcrypt from 'bcryptjs'

// 8 more students with roommate profiles. One is not looking, and 3 are male, to show the same-gender rule.
const STUDENTS = [
  { fullName: 'Lara Khoury', email: 'lara.k@unistay.test', phone: '70111222', gender: 'female', campus: 'AUB Main Campus', major: 'Biology', year: 2, looking: true, budget: 420, moveIn: '2027-02-01', sleep: 'early_bird', clean: 5, smoking: false, guests: false, study: 'library', bio: 'Pre-med, early riser, very tidy.' },
  { fullName: 'Maya Saleh', email: 'maya.s@unistay.test', phone: '70222333', gender: 'female', campus: 'AUB Main Campus', major: 'Computer Science', year: 3, looking: true, budget: 380, moveIn: '2027-02-15', sleep: 'flexible', clean: 4, smoking: false, guests: true, study: 'quiet_room', bio: 'Coder and coffee lover. Friends visit sometimes.' },
  { fullName: 'Jana Hamdan', email: 'jana.h@unistay.test', phone: '70333444', gender: 'female', campus: 'AUB Main Campus', major: 'Architecture', year: 1, looking: true, budget: 350, moveIn: '2027-01-15', sleep: 'night_owl', clean: 3, smoking: false, guests: true, study: 'with_music', bio: 'Studio projects keep me up late.' },
  { fullName: 'Rita Nassar', email: 'rita.n@unistay.test', phone: '70444555', gender: 'female', campus: 'LAU Byblos Campus', major: 'Pharmacy', year: 4, looking: true, budget: 300, moveIn: '2027-02-01', sleep: 'early_bird', clean: 4, smoking: false, guests: false, study: 'group', bio: 'Looking for a calm flat near the Byblos campus.' },
  { fullName: 'Dana Karam', email: 'dana.k@unistay.test', phone: '70777888', gender: 'female', campus: 'AUB Main Campus', major: 'Law', year: 2, looking: false, budget: 450, moveIn: '2027-02-01', sleep: 'early_bird', clean: 4, smoking: false, guests: false, study: 'library', bio: 'Already found a roommate, thanks!' },
  { fullName: 'Omar Mansour', email: 'omar.m@unistay.test', phone: '70888999', gender: 'male', campus: 'AUB Main Campus', major: 'Engineering', year: 3, looking: true, budget: 400, moveIn: '2027-02-01', sleep: 'night_owl', clean: 3, smoking: false, guests: true, study: 'group', bio: 'Engineering student, plays football on weekends.' },
  { fullName: 'Ali Farhat', email: 'ali.f@unistay.test', phone: '70999000', gender: 'male', campus: 'LIU Beirut Campus', major: 'Business', year: 2, looking: true, budget: 280, moveIn: '2027-03-01', sleep: 'flexible', clean: 4, smoking: true, guests: true, study: 'with_music', bio: 'Easy-going. I smoke on the balcony only.' },
  { fullName: 'Hadi Zein', email: 'hadi.z@unistay.test', phone: '71000111', gender: 'male', campus: 'UL Zahle Campus', major: 'Nursing', year: 3, looking: true, budget: 200, moveIn: '2027-02-10', sleep: 'early_bird', clean: 5, smoking: false, guests: false, study: 'quiet_room', bio: 'Quiet during the day, night shifts at the hospital.' },
]

// Your current rules only allow early, late and flexible. The fixed rules (docs/schema-fixes/users.json)
// allow the client's early_bird and night_owl. Until they're pasted, everyone is flexible, so the seed still works.
async function canUseClientSleepValues(db) {
  const [users] = await db.listCollections({ name: 'users' }).toArray()
  const allowed = users?.options?.validator?.$jsonSchema?.properties?.studentProfile?.properties?.habits?.properties?.sleepSchedule?.enum
  return !allowed || allowed.includes('early_bird')
}

export async function seedRoommates(db, { password, stamp, campuses, universityIds }) {
  const passwordHash = await bcrypt.hash(password, 10)
  const useClientValues = await canUseClientSleepValues(db)

  const findCampus = (label) => {
    const [shortName, ...name] = label.split(' ')
    return campuses.find((campus) => campus.university.equals(universityIds.get(shortName)) && campus.name === name.join(' '))._id
  }

  const documents = STUDENTS.map((student) => ({
    fullName: student.fullName,
    email: student.email,
    phone: student.phone,
    gender: student.gender,
    role: 'student',
    status: 'active',
    passwordHash,
    studentProfile: {
      campus: findCampus(student.campus),
      major: student.major,
      year: student.year,
      lookingForRoommate: student.looking,
      roommateBudget: student.budget,
      moveInDate: new Date(`${student.moveIn}T00:00:00.000Z`),
      bio: student.bio,
      habits: {
        sleepSchedule: useClientValues ? student.sleep : 'flexible',
        cleanliness: student.clean,
        smoking: student.smoking,
        guests: student.guests,
        studyHabits: student.study,
      },
    },
    ...stamp,
  }))
  await db.collection('users').insertMany(documents)
  return documents.length
}
