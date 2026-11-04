// Fake data used when VITE_USE_MOCK=true (until the backend exists). Delete with mock mode.
// Field names follow the ERD "listings" and "notifications" collections.
import { calculateMonthlyTotal } from './calculateCost'
import heroLivingRoom from '../assets/images/storyboard/hero-living-room.jpg'
import roomSingleCurtain from '../assets/images/storyboard/room-single-curtain.jpg'
import roomSingleKitchen from '../assets/images/storyboard/room-single-kitchen.jpg'
import roomSingleMain from '../assets/images/storyboard/room-single-main.jpg'
import roomSingleWindow from '../assets/images/storyboard/room-single-window.jpg'
import sharedLoft from '../assets/images/storyboard/shared-loft.jpg'
import studioHamra from '../assets/images/storyboard/studio-hamra.jpg'

export const mockUniversities = [
  { _id: 'uni-1', name: 'American University of Beirut', shortName: 'AUB', city: 'Beirut', lat: 33.9008, lng: 35.4806 },
  { _id: 'uni-2', name: 'Lebanese American University – Byblos', shortName: 'LAU', city: 'Jbeil', lat: 34.115, lng: 35.674 },
  { _id: 'uni-3', name: 'Beirut Arab University – Tripoli', shortName: 'BAU', city: 'Tripoli', lat: 34.428, lng: 35.835 },
  { _id: 'uni-4', name: 'Lebanese International University – Saida', shortName: 'LIU', city: 'Saida', lat: 33.553, lng: 35.372 },
]

const owners = {
  rana: { _id: 'owner-1', fullName: 'Rana Haddad', phone: '71234567', isVerified: true, createdAt: '2024-03-12T10:00:00Z' },
  karim: { _id: 'owner-2', fullName: 'Karim Saleh', phone: '03456789', isVerified: true, createdAt: '2023-09-01T10:00:00Z' },
  maya: { _id: 'owner-3', fullName: 'Maya Khoury', phone: '76543210', isVerified: false, createdAt: '2026-06-20T10:00:00Z' },
}

// The 7 room photos from the storyboard. Each dorm gets 3 of them, starting at a different one.
const roomPhotos = [studioHamra, roomSingleMain, sharedLoft, roomSingleWindow, heroLivingRoom, roomSingleKitchen, roomSingleCurtain]

function makePhotos(startIndex) {
  return [0, 1, 2].map((step) => ({ url: roomPhotos[(startIndex + step) % roomPhotos.length] }))
}

function makeExtraCosts(generator, electricity, water, internet) {
  return [
    { name: 'Generator', amount: generator },
    { name: 'Electricity', amount: electricity },
    { name: 'Water', amount: water },
    { name: 'Internet', amount: internet },
  ]
}

const commonRules = ['No smoking inside', 'Quiet hours after 11 PM']

const dormList = [
  { _id: '1', title: 'Sunny Hamra Studio', university: 'uni-1', roomType: 'single', genderPolicy: 'mixed', propertyType: 'studio',
    location: { address: 'Hamra Main Street, Hamra', city: 'Beirut', lat: 33.8965, lng: 35.4818 },
    rent: 520, deposit: 520, capacity: 1, minLeaseMonths: 6, extraCosts: makeExtraCosts(60, 25, 10, 20),
    amenities: ['wifi', 'generator', 'ac', 'furnished', 'kitchen'], rules: commonRules, owner: owners.rana,
    lastConfirmedAt: '2026-10-28T09:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.9, viewsCount: 312 },
  { _id: '2', title: 'Bliss Street Single Room', university: 'uni-1', roomType: 'single', genderPolicy: 'girls', propertyType: 'dorm',
    location: { address: 'Bliss Street, Hamra', city: 'Beirut', lat: 33.8992, lng: 35.4832 },
    rent: 390, deposit: 390, capacity: 1, minLeaseMonths: 4, extraCosts: makeExtraCosts(50, 20, 8, 15),
    amenities: ['wifi', 'generator', 'furnished', 'laundry', 'security'], rules: [...commonRules, 'No male visitors after 9 PM'],
    owner: owners.rana, lastConfirmedAt: '2026-10-26T12:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.8, viewsCount: 451 },
  { _id: '3', title: 'Makdessi Shared Loft', university: 'uni-1', roomType: 'shared', genderPolicy: 'boys', propertyType: 'apartment',
    location: { address: 'Makdessi Street, Hamra', city: 'Beirut', lat: 33.8962, lng: 35.485 },
    rent: 260, deposit: 260, capacity: 3, minLeaseMonths: 4, extraCosts: makeExtraCosts(45, 20, 5, 10),
    amenities: ['wifi', 'generator', 'kitchen', 'laundry'], rules: commonRules, owner: owners.karim,
    lastConfirmedAt: '2026-10-20T08:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.5, viewsCount: 198 },
  { _id: '4', title: 'Clemenceau Double Room', university: 'uni-1', roomType: 'double', genderPolicy: 'girls', propertyType: 'apartment',
    location: { address: 'Clemenceau Street', city: 'Beirut', lat: 33.897, lng: 35.49 },
    rent: 340, deposit: 340, capacity: 2, minLeaseMonths: 6, extraCosts: makeExtraCosts(55, 20, 8, 15),
    amenities: ['wifi', 'ac', 'furnished', 'security', 'parking'], rules: commonRules, owner: owners.maya,
    lastConfirmedAt: '2026-09-02T10:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.6, viewsCount: 143 },
  { _id: '5', title: 'Ras Beirut Garden Studio', university: 'uni-1', roomType: 'single', genderPolicy: 'mixed', propertyType: 'studio',
    location: { address: 'Ras Beirut', city: 'Beirut', lat: 33.9005, lng: 35.476 },
    rent: 600, deposit: 600, capacity: 1, minLeaseMonths: 10, extraCosts: makeExtraCosts(70, 30, 10, 25),
    amenities: ['wifi', 'generator', 'ac', 'furnished', 'kitchen', 'laundry', 'security'], rules: commonRules, owner: owners.karim,
    lastConfirmedAt: '2026-10-29T15:00:00Z', availability: 'full', status: 'approved', ratingAvg: 4.9, viewsCount: 520 },
  { _id: '6', title: 'Verdun Budget Shared Room', university: 'uni-1', roomType: 'shared', genderPolicy: 'boys', propertyType: 'dorm',
    location: { address: 'Verdun Street', city: 'Beirut', lat: 33.8845, lng: 35.4835 },
    rent: 210, deposit: 200, capacity: 4, minLeaseMonths: 4, extraCosts: makeExtraCosts(40, 15, 5, 10),
    amenities: ['wifi', 'generator', 'kitchen'], rules: [...commonRules, 'Clean the kitchen after use'], owner: owners.maya,
    lastConfirmedAt: '2026-10-15T09:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.1, viewsCount: 87 },
  { _id: '7', title: 'Byblos Old Souk Room', university: 'uni-2', roomType: 'single', genderPolicy: 'girls', propertyType: 'house',
    location: { address: 'Old Souk', city: 'Jbeil', lat: 34.1215, lng: 35.6475 },
    rent: 330, deposit: 330, capacity: 1, minLeaseMonths: 6, extraCosts: makeExtraCosts(50, 20, 8, 15),
    amenities: ['wifi', 'generator', 'furnished', 'laundry'], rules: commonRules, owner: owners.rana,
    lastConfirmedAt: '2026-10-22T11:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.7, viewsCount: 176 },
  { _id: '8', title: 'Jbeil Seaside Double', university: 'uni-2', roomType: 'double', genderPolicy: 'mixed', propertyType: 'apartment',
    location: { address: 'Seaside Road', city: 'Jbeil', lat: 34.112, lng: 35.662 },
    rent: 280, deposit: 280, capacity: 2, minLeaseMonths: 4, extraCosts: makeExtraCosts(45, 20, 5, 15),
    amenities: ['wifi', 'ac', 'kitchen', 'parking'], rules: commonRules, owner: owners.karim,
    lastConfirmedAt: '2026-08-30T10:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.3, viewsCount: 64 },
  { _id: '9', title: 'El Mina Shared Flat', university: 'uni-3', roomType: 'shared', genderPolicy: 'boys', propertyType: 'apartment',
    location: { address: 'El Mina', city: 'Tripoli', lat: 34.444, lng: 35.817 },
    rent: 150, deposit: 150, capacity: 3, minLeaseMonths: 4, extraCosts: makeExtraCosts(35, 15, 5, 10),
    amenities: ['wifi', 'generator', 'kitchen'], rules: commonRules, owner: owners.maya,
    lastConfirmedAt: '2026-10-24T13:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.0, viewsCount: 55 },
  { _id: '10', title: 'Dam w Farez Studio', university: 'uni-3', roomType: 'single', genderPolicy: 'girls', propertyType: 'studio',
    location: { address: 'Dam w Farez', city: 'Tripoli', lat: 34.43, lng: 35.836 },
    rent: 300, deposit: 300, capacity: 1, minLeaseMonths: 6, extraCosts: makeExtraCosts(50, 20, 8, 15),
    amenities: ['wifi', 'generator', 'ac', 'furnished', 'security'], rules: commonRules, owner: owners.rana,
    lastConfirmedAt: '2026-10-27T10:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.6, viewsCount: 132 },
  { _id: '11', title: 'Saida Corniche Double', university: 'uni-4', roomType: 'double', genderPolicy: 'boys', propertyType: 'apartment',
    location: { address: 'Corniche', city: 'Saida', lat: 33.561, lng: 35.37 },
    rent: 220, deposit: 220, capacity: 2, minLeaseMonths: 4, extraCosts: makeExtraCosts(40, 20, 5, 10),
    amenities: ['wifi', 'generator', 'kitchen', 'laundry', 'parking'], rules: commonRules, owner: owners.karim,
    lastConfirmedAt: '2026-10-18T09:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.2, viewsCount: 71 },
  { _id: '12', title: 'Saida Old City Single', university: 'uni-4', roomType: 'single', genderPolicy: 'mixed', propertyType: 'house',
    location: { address: 'Old City', city: 'Saida', lat: 33.563, lng: 35.374 },
    rent: 250, deposit: 250, capacity: 1, minLeaseMonths: 6, extraCosts: makeExtraCosts(45, 20, 5, 10),
    amenities: ['wifi', 'furnished', 'kitchen'], rules: commonRules, owner: owners.maya,
    lastConfirmedAt: '2026-10-10T09:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.4, viewsCount: 90 },
]

// Add the parts that are the same for every dorm: description, photos and the true monthly cost
export const mockDorms = dormList.map((dorm, index) => ({
  ...dorm,
  description: `${dorm.title} is a ${dorm.roomType} room close to campus, with all monthly costs listed upfront.`,
  photos: makePhotos(index),
  totalMonthlyCost: calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts }),
}))

// Dorm ids the logged-in student has saved (changed by toggleSaveDorm in mock mode)
export const mockSavedDormIds = ['2', '7']

export const mockNotifications = [
  { _id: 'n-1', type: 'inquiry_reply', title: 'New reply from Rana H.', message: 'Yes, the room is free from February 1.',
    listing: '2', link: '/dorms/2', isRead: false, createdAt: '2026-10-30T08:15:00Z' },
  { _id: 'n-2', type: 'price_drop', title: 'Price drop on a saved home', message: 'Byblos Old Souk Room is now $330 / month.',
    listing: '7', link: '/dorms/7', isRead: false, createdAt: '2026-10-29T17:40:00Z' },
  { _id: 'n-3', type: 'roommate_request', title: 'New roommate request', message: 'Lara K. wants to be your roommate (92% match).',
    listing: null, link: '/student/requests?tab=roommate', isRead: false, createdAt: '2026-10-29T10:05:00Z' },
  { _id: 'n-4', type: 'dorm_available', title: 'A home is available again', message: 'Makdessi Shared Loft has a free bed.',
    listing: '3', link: '/dorms/3', isRead: true, createdAt: '2026-10-27T14:30:00Z' },
  { _id: 'n-5', type: 'review_reply', title: 'The owner replied to your review', message: 'Karim S. answered your review of Jbeil Seaside Double.',
    listing: '8', link: '/dorms/8', isRead: true, createdAt: '2026-10-24T09:00:00Z' },
  { _id: 'n-6', type: 'inquiry_reply', title: 'New reply from Maya K.', message: 'The deposit is refundable at the end of the lease.',
    listing: '4', link: '/dorms/4', isRead: true, createdAt: '2026-10-20T19:20:00Z' },
]

// ---------- Student features (screens 09–20) ----------

// The logged-in student. Only used through getProfile and the update functions in userService.
export const mockStudent = {
  _id: 'student-1',
  fullName: 'Nour Assaf',
  email: 'nour.a@mail.aub.edu',
  phone: '71234567',
  role: 'student',
  gender: 'female',
  university: 'uni-1',
  major: 'Computer Science',
  year: 3,
  preferences: { maxBudget: 500, roomTypes: ['single', 'double'], cities: ['Beirut'], amenities: ['wifi', 'generator'], transportMode: 'walk' },
  roommateProfile: {
    lookingForRoommate: true, budget: 400, moveInDate: '2027-02-01', sleepSchedule: 'early_bird', cleanliness: 4,
    smoking: false, guests: false, studyHabits: 'library', bio: 'Third-year CS student. Quiet on weekdays, happy to cook on weekends.',
  },
}

// The current password of the mock student, so changePassword can show its error (test value only)
export const mockStudentPassword = { current: 'student123' }

const studentSender = { _id: mockStudent._id, fullName: mockStudent.fullName }

// dormId links to mockDorms; requestService adds the dorm info to each answer
export const mockRequests = [
  { _id: 'req-1', dormId: '2', status: 'accepted', moveInDate: '2027-02-01', createdAt: '2026-10-25T09:00:00Z', lastMessageAt: '2026-10-30T08:15:00Z',
    messages: [
      { sender: studentSender, text: 'Hi, is the room free for the spring semester?', createdAt: '2026-10-25T09:00:00Z' },
      { sender: owners.rana, text: 'Yes, the room is free from February 1.', createdAt: '2026-10-30T08:15:00Z' },
    ] },
  { _id: 'req-2', dormId: '8', status: 'accepted', moveInDate: '2026-09-01', createdAt: '2026-08-10T12:00:00Z', lastMessageAt: '2026-08-12T10:30:00Z',
    messages: [
      { sender: studentSender, text: 'Can I visit the double room this week?', createdAt: '2026-08-10T12:00:00Z' },
      { sender: owners.karim, text: 'Of course, any day after 4 PM.', createdAt: '2026-08-11T16:00:00Z' },
      { sender: studentSender, text: 'Great, I will come on Thursday.', createdAt: '2026-08-12T10:30:00Z' },
    ] },
  { _id: 'req-3', dormId: '4', status: 'pending', moveInDate: '2027-03-01', createdAt: '2026-10-18T11:00:00Z', lastMessageAt: '2026-10-20T19:20:00Z',
    messages: [
      { sender: studentSender, text: 'Is the deposit refundable?', createdAt: '2026-10-18T11:00:00Z' },
      { sender: owners.maya, text: 'The deposit is refundable at the end of the lease.', createdAt: '2026-10-20T19:20:00Z' },
    ] },
  { _id: 'req-4', dormId: '5', status: 'rejected', moveInDate: '2026-12-01', createdAt: '2026-10-05T14:00:00Z', lastMessageAt: '2026-10-06T09:00:00Z',
    messages: [
      { sender: studentSender, text: 'Hello, is the garden studio still available?', createdAt: '2026-10-05T14:00:00Z' },
      { sender: owners.karim, text: 'Sorry, it is full until next year.', createdAt: '2026-10-06T09:00:00Z' },
    ] },
  { _id: 'req-5', dormId: '12', status: 'cancelled', moveInDate: '2026-11-15', createdAt: '2026-09-28T10:00:00Z', lastMessageAt: '2026-09-28T10:00:00Z',
    messages: [{ sender: studentSender, text: 'Is the kitchen shared with other students?', createdAt: '2026-09-28T10:00:00Z' }] },
]

// Only rm-1 to rm-6 appear for this student: rm-7 is not looking, rm-8 is another gender (same gender only).
// In roommateProfile, guests means "fine with guests at home". phone and email stay hidden until a request is accepted.
export const mockRoommates = [
  { _id: 'rm-1', fullName: 'Lara Khoury', gender: 'female', university: 'uni-1', major: 'Biology', year: 2, phone: '70111222', email: 'lara.k@mail.aub.edu',
    roommateProfile: { lookingForRoommate: true, budget: 420, moveInDate: '2027-02-01', sleepSchedule: 'early_bird', cleanliness: 5, smoking: false, guests: false, studyHabits: 'library', bio: 'Pre-med, early riser, very tidy.' } },
  { _id: 'rm-2', fullName: 'Maya Saleh', gender: 'female', university: 'uni-1', major: 'Computer Science', year: 3, phone: '70222333', email: 'maya.s@mail.aub.edu',
    roommateProfile: { lookingForRoommate: true, budget: 380, moveInDate: '2027-02-15', sleepSchedule: 'flexible', cleanliness: 4, smoking: false, guests: true, studyHabits: 'quiet_room', bio: 'Coder and coffee lover. Friends visit sometimes.' } },
  { _id: 'rm-3', fullName: 'Jana Hamdan', gender: 'female', university: 'uni-1', major: 'Architecture', year: 1, phone: '70333444', email: 'jana.h@mail.aub.edu',
    roommateProfile: { lookingForRoommate: true, budget: 350, moveInDate: '2027-01-15', sleepSchedule: 'night_owl', cleanliness: 3, smoking: false, guests: true, studyHabits: 'with_music', bio: 'Studio projects keep me up late.' } },
  { _id: 'rm-4', fullName: 'Rita Nassar', gender: 'female', university: 'uni-2', major: 'Pharmacy', year: 4, phone: '70444555', email: 'rita.n@lau.edu',
    roommateProfile: { lookingForRoommate: true, budget: 300, moveInDate: '2027-02-01', sleepSchedule: 'early_bird', cleanliness: 4, smoking: false, guests: false, studyHabits: 'group', bio: 'Looking for a calm flat near the Byblos campus.' } },
  { _id: 'rm-5', fullName: 'Yara Fares', gender: 'female', university: 'uni-3', major: 'Business', year: 2, phone: '70555666', email: 'yara.f@bau.edu',
    roommateProfile: { lookingForRoommate: true, budget: 250, moveInDate: '2027-03-01', sleepSchedule: 'flexible', cleanliness: 3, smoking: true, guests: true, studyHabits: 'group', bio: 'Social and easy-going. I smoke on the balcony only.' } },
  { _id: 'rm-6', fullName: 'Hiba Mansour', gender: 'female', university: 'uni-4', major: 'Nursing', year: 3, phone: '70666777', email: 'hiba.m@liu.edu',
    roommateProfile: { lookingForRoommate: true, budget: 280, moveInDate: '2027-02-10', sleepSchedule: 'night_owl', cleanliness: 5, smoking: false, guests: false, studyHabits: 'quiet_room', bio: 'Night shifts at the hospital, quiet during the day.' } },
  { _id: 'rm-7', fullName: 'Dana Karam', gender: 'female', university: 'uni-1', major: 'Law', year: 2, phone: '70777888', email: 'dana.k@mail.aub.edu',
    roommateProfile: { lookingForRoommate: false, budget: 450, moveInDate: '2027-02-01', sleepSchedule: 'early_bird', cleanliness: 4, smoking: false, guests: false, studyHabits: 'library', bio: 'Already found a roommate, thanks!' } },
  { _id: 'rm-8', fullName: 'Omar Mansour', gender: 'male', university: 'uni-1', major: 'Engineering', year: 3, phone: '70888999', email: 'omar.m@mail.aub.edu',
    roommateProfile: { lookingForRoommate: true, budget: 400, moveInDate: '2027-02-01', sleepSchedule: 'night_owl', cleanliness: 3, smoking: false, guests: true, studyHabits: 'group', bio: 'Engineering student, plays football on weekends.' } },
]

export const mockRoommateRequests = [
  { _id: 'rr-1', sender: { _id: 'rm-1', fullName: 'Lara Khoury' }, receiver: studentSender, message: 'Hi Nour, our schedules look like a great match!', status: 'pending', createdAt: '2026-10-29T10:05:00Z' },
  { _id: 'rr-2', sender: studentSender, receiver: { _id: 'rm-2', fullName: 'Maya Saleh' }, message: 'Hi Maya, are you still looking for a flat near AUB?', status: 'pending', createdAt: '2026-10-27T15:00:00Z' },
  { _id: 'rr-3', sender: studentSender, receiver: { _id: 'rm-3', fullName: 'Jana Hamdan' }, message: 'Hi Jana, want to look for a place together?', status: 'accepted', createdAt: '2026-10-15T09:30:00Z' },
]

// Field names follow the ERD "reviews" collection: ratings, overall, comment, ownerReply, status
export const mockReviews = [
  { _id: 'rev-1', dormId: '2', student: { _id: 'rm-1', fullName: 'Lara Khoury' }, overall: 5, ratings: { cleanliness: 5, value: 5, location: 5, owner: 5 },
    comment: 'The costs were exactly what the listing said. Rana fixed the AC the same day I messaged her.', ownerReply: null, status: 'approved', createdAt: '2026-06-10T10:00:00Z' },
  { _id: 'rev-2', dormId: '2', student: { _id: 'rm-7', fullName: 'Dana Karam' }, overall: 4, ratings: { cleanliness: 4, value: 4, location: 5, owner: 4 },
    comment: 'Perfect for early classes. The kitchen is small when everyone cooks at once.', ownerReply: { text: 'Thank you Dana, we added a second stove this year.', createdAt: '2026-05-02T12:00:00Z' }, status: 'approved', createdAt: '2026-04-28T18:00:00Z' },
  { _id: 'rev-3', dormId: '1', student: { _id: 'rm-2', fullName: 'Maya Saleh' }, overall: 5, ratings: { cleanliness: 5, value: 4, location: 5, owner: 5 },
    comment: 'Bright studio and the generator never stopped once.', ownerReply: null, status: 'approved', createdAt: '2026-07-01T09:00:00Z' },
  { _id: 'rev-4', dormId: '5', student: { _id: 'rm-3', fullName: 'Jana Hamdan' }, overall: 5, ratings: { cleanliness: 5, value: 4, location: 5, owner: 5 },
    comment: 'Expensive, but the garden and the quiet street are worth it.', ownerReply: null, status: 'approved', createdAt: '2026-03-15T11:00:00Z' },
  { _id: 'rev-5', dormId: '8', student: studentSender, overall: 4, ratings: { cleanliness: 4, value: 5, location: 4, owner: 4 },
    comment: 'Good price for the area and a very helpful owner.', ownerReply: { text: 'Thanks Nour, you were a great tenant!', createdAt: '2026-10-24T09:00:00Z' }, status: 'approved', createdAt: '2026-10-20T14:00:00Z' },
  { _id: 'rev-6', dormId: '7', student: { _id: 'rm-4', fullName: 'Rita Nassar' }, overall: 4, ratings: { cleanliness: 4, value: 4, location: 5, owner: 4 },
    comment: 'Lovely old house in the souk, a short ride from campus.', ownerReply: null, status: 'approved', createdAt: '2026-02-20T16:00:00Z' },
]
