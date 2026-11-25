// Demo data for scripts/seed.js. Coordinates are approximate and only used for straight-line distances.

export const UNIVERSITIES = [
  { shortName: 'LIU', name: 'Lebanese International University' },
  { shortName: 'AUB', name: 'American University of Beirut' },
  { shortName: 'LAU', name: 'Lebanese American University' },
  { shortName: 'BAU', name: 'Beirut Arab University' },
  { shortName: 'UOB', name: 'University of Balamand' },
  { shortName: 'UL', name: 'Lebanese University' },
]

// Only added if that university doesn't already have a campus with this name
export const CAMPUSES = [
  { university: 'LIU', name: 'Beirut Campus', city: 'Beirut', lat: 33.8825, lng: 35.4868 },
  { university: 'LIU', name: 'Tripoli Campus', city: 'Tripoli', lat: 34.4281, lng: 35.8364 },
  { university: 'LIU', name: 'Saida Campus', city: 'Saida', lat: 33.5571, lng: 35.3781 },
  { university: 'AUB', name: 'Main Campus', city: 'Beirut', lat: 33.9006, lng: 35.48 },
  { university: 'LAU', name: 'Beirut Campus', city: 'Beirut', lat: 33.8932, lng: 35.478 },
  { university: 'LAU', name: 'Byblos Campus', city: 'Byblos', lat: 34.116, lng: 35.674 },
  { university: 'BAU', name: 'Beirut Campus', city: 'Beirut', lat: 33.8636, lng: 35.4928 },
  { university: 'BAU', name: 'Tripoli Campus', city: 'Tripoli', lat: 34.4365, lng: 35.8497 },
  { university: 'UOB', name: 'Koura Campus', city: 'Koura', lat: 34.3677, lng: 35.7736 },
  { university: 'UL', name: 'Hadath Campus', city: 'Hadath', lat: 33.8237, lng: 35.5379 },
  { university: 'UL', name: 'Zahle Campus', city: 'Zahle', lat: 33.8463, lng: 35.902 },
]

// key is the short value the client uses, matched to the document with this name
export const AMENITY_KEYS = [
  { name: 'Wi-Fi', key: 'wifi' },
  { name: 'Generator', key: 'generator' },
  { name: 'Air conditioning', key: 'ac' },
  { name: 'Furnished', key: 'furnished' },
  { name: 'Laundry', key: 'laundry' },
  { name: 'Shared kitchen', key: 'kitchen' },
  { name: 'Parking', key: 'parking' },
  { name: 'Security', key: 'security' },
]

export const ROOM_TYPE_KEYS = [
  { name: 'Single room', key: 'single' },
  { name: 'Double room', key: 'double' },
  { name: 'Shared apartment', key: 'shared' },
]

// Served by the client from client/public/seed-photos
const PHOTOS = ['studio-hamra', 'room-single-main', 'shared-loft', 'room-single-window', 'hero-living-room', 'room-single-kitchen', 'room-single-curtain']

export function makePhotos(index) {
  return [0, 1, 2].map((step) => ({
    url: `/seed-photos/${PHOTOS[(index + step) % PHOTOS.length]}.jpg`,
    isCover: step === 0,
  }))
}

export const USERS = {
  admin: { fullName: 'Seed Admin', email: 'seed.admin@unistay.test', phone: '70000001', role: 'admin', gender: 'male' },
  ownerRana: { fullName: 'Rana Haddad', email: 'rana.owner@unistay.test', phone: '71234567', role: 'owner', gender: 'female' },
  ownerKarim: { fullName: 'Karim Saleh', email: 'karim.owner@unistay.test', phone: '03456789', role: 'owner', gender: 'male' },
  student: { fullName: 'Nour Assaf', email: 'nour.student@unistay.test', phone: '76543210', role: 'student', gender: 'female' },
}

// costs: generator, electricity, water, internet. confirmed: days ago.
const row = (owner, title, address, city, lat, lng, roomType, genderPolicy, propertyType, rent, costs, amenities, confirmed, availability = 'available') => ({
  owner, title, address, city, lat, lng, roomType, genderPolicy, propertyType, rent, costs, amenities, confirmed, availability,
})

export const LISTINGS = [
  row('ownerRana', 'Sunny Hamra Studio', 'Hamra Main Street, Hamra', 'Beirut', 33.8965, 35.4818, 'single', 'girls', 'studio', 520, [60, 25, 10, 20], ['wifi', 'generator', 'ac', 'furnished', 'kitchen'], 2),
  row('ownerRana', 'Bliss Street Single Room', 'Bliss Street, Hamra', 'Beirut', 33.8992, 35.4832, 'single', 'girls', 'dorm', 390, [50, 20, 8, 15], ['wifi', 'generator', 'furnished', 'laundry', 'security'], 5),
  row('ownerKarim', 'Makdessi Shared Loft', 'Makdessi Street, Hamra', 'Beirut', 33.8962, 35.485, 'shared', 'boys', 'apartment', 260, [45, 20, 5, 10], ['wifi', 'generator', 'kitchen', 'laundry'], 9),
  row('ownerRana', 'Clemenceau Double Room', 'Clemenceau Street', 'Beirut', 33.897, 35.49, 'double', 'girls', 'apartment', 340, [55, 20, 8, 15], ['wifi', 'ac', 'furnished', 'security', 'parking'], 20),
  row('ownerKarim', 'Ras Beirut Garden Studio', 'Ras Beirut', 'Beirut', 33.9005, 35.476, 'single', 'boys', 'studio', 600, [70, 30, 10, 25], ['wifi', 'generator', 'ac', 'furnished', 'kitchen', 'laundry', 'security'], 1, 'full'),
  row('ownerKarim', 'Verdun Budget Shared Room', 'Verdun Street', 'Beirut', 33.8845, 35.4835, 'shared', 'boys', 'dorm', 210, [40, 15, 5, 10], ['wifi', 'generator', 'kitchen'], 14),
  row('ownerRana', 'Byblos Old Souk Room', 'Old Souk', 'Jbeil', 34.1215, 35.6475, 'single', 'girls', 'apartment', 330, [50, 20, 8, 15], ['wifi', 'generator', 'furnished', 'laundry'], 3),
  row('ownerKarim', 'Jbeil Seaside Double', 'Seaside Road', 'Jbeil', 34.112, 35.662, 'double', 'boys', 'apartment', 280, [45, 20, 5, 15], ['wifi', 'ac', 'kitchen', 'parking'], 70),
  row('ownerRana', 'Blat Campus Studio', 'Blat Road', 'Jbeil', 34.1165, 35.6705, 'single', 'girls', 'studio', 410, [55, 20, 5, 15], ['wifi', 'generator', 'ac', 'furnished'], 7),
  row('ownerKarim', 'El Mina Shared Flat', 'El Mina', 'Tripoli', 34.444, 35.817, 'shared', 'boys', 'apartment', 150, [35, 15, 5, 10], ['wifi', 'generator', 'kitchen'], 11),
  row('ownerRana', 'Dam w Farez Studio', 'Dam w Farez', 'Tripoli', 34.43, 35.836, 'single', 'girls', 'studio', 300, [50, 20, 8, 15], ['wifi', 'generator', 'ac', 'furnished', 'security'], 6),
  row('ownerKarim', 'Saida Corniche Double', 'Corniche', 'Saida', 33.561, 35.37, 'double', 'boys', 'apartment', 220, [40, 20, 5, 10], ['wifi', 'generator', 'kitchen', 'laundry', 'parking'], 16),
  row('ownerRana', 'Saida Old City Single', 'Old City', 'Saida', 33.563, 35.374, 'single', 'girls', 'apartment', 250, [45, 20, 5, 10], ['wifi', 'furnished', 'kitchen'], 22),
  row('ownerKarim', 'Zahle Berdawni Room', 'Berdawni Street', 'Zahle', 33.8497, 35.9042, 'single', 'girls', 'apartment', 200, [35, 15, 5, 10], ['wifi', 'generator', 'furnished'], 4),
  row('ownerRana', 'Zahle Shared Apartment', 'Maalaka', 'Zahle', 33.8354, 35.9012, 'shared', 'boys', 'apartment', 140, [30, 15, 5, 10], ['wifi', 'kitchen', 'parking'], 12),
]

// Owner demo: listings in every status, so each owner screen has something to show. Students never see these
// in search, except the approved one, which was last confirmed 35 days ago ("ask the owner if it is still free").
// The admin's stale list shows it, and Jbeil Seaside Double (70 days, already hidden from search).
// photoCount: how many photos (a draft is half done). submitted: days ago. feedback: [status, message, days ago].
export const STATUS_LISTINGS = [
  { ...row('ownerRana', 'Achrafieh Sunny Studio', 'Sassine Square, Achrafieh', 'Beirut', 33.8869, 35.5211, 'single', 'girls', 'studio', 450, [55, 20, 8, 15], ['wifi', 'ac'], 0),
    status: 'draft', photoCount: 1 },
  { ...row('ownerKarim', 'Hadath Student Room', 'Main Road, Hadath', 'Hadath', 33.8275, 35.535, 'single', 'boys', 'dorm', 230, [40, 15, 5, 10], ['wifi', 'generator'], 0),
    status: 'draft', photoCount: 0 },
  { ...row('ownerRana', 'Gemmayzeh Single Room', 'Gouraud Street, Gemmayzeh', 'Beirut', 33.8945, 35.5155, 'single', 'girls', 'apartment', 380, [50, 20, 8, 15], ['wifi', 'generator', 'furnished'], 0),
    status: 'pending', submitted: 1 },
  { ...row('ownerKarim', 'Tripoli Azmi Double', 'Azmi Street', 'Tripoli', 34.4335, 35.8385, 'double', 'boys', 'apartment', 200, [40, 15, 5, 10], ['wifi', 'generator', 'kitchen'], 0),
    status: 'pending', submitted: 2, feedback: [['rejected', 'Please add a photo of the bathroom and say if the rent is per bed or per room.', 6]] },
  { ...row('ownerRana', 'Mar Mikhael Loft Room', 'Armenia Street, Mar Mikhael', 'Beirut', 33.8985, 35.5265, 'single', 'girls', 'apartment', 400, [50, 20, 8, 15], ['wifi', 'generator', 'ac', 'furnished'], 0),
    status: 'pending', submitted: 4 },
  { ...row('ownerRana', 'Hamra Rooftop Room', 'Sidani Street, Hamra', 'Beirut', 33.8958, 35.4795, 'single', 'girls', 'apartment', 420, [55, 25, 8, 15], ['wifi', 'ac', 'furnished'], 0),
    status: 'rejected', submitted: 5, feedback: [['rejected', 'The photos are too dark and the address is missing the building name. Please fix both and submit again.', 3]] },
  { ...row('ownerKarim', 'Zahle Hoch Room', 'Hoch Al Oumara', 'Zahle', 33.851, 35.898, 'shared', 'boys', 'apartment', 160, [30, 15, 5, 10], ['wifi', 'kitchen'], 0),
    status: 'rejected', submitted: 8, feedback: [['rejected', 'Please add the floor number and a photo of the shared bathroom.', 6]] },
  { ...row('ownerKarim', 'Hadath Campus Double', 'Near the Lebanese University', 'Hadath', 33.826, 35.54, 'double', 'boys', 'apartment', 260, [45, 20, 5, 10], ['wifi', 'generator', 'parking'], 35),
    status: 'approved', submitted: 47, feedback: [['approved', 'Everything looks good. Welcome to UniStay!', 46]] },
]
