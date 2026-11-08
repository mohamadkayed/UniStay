export const ROLES = {
  STUDENT: 'student',
  OWNER: 'owner',
  ADMIN: 'admin',
}

// Where each role lands after logging in
export const DASHBOARD_PATHS = {
  student: '/student',
  owner: '/owner',
  admin: '/admin',
}

// Values match users.gender in the ERD
export const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
]

// Values match listings.genderPolicy in the ERD (who can live in the dorm)
export const GENDER_POLICIES = [
  { value: 'boys', label: 'Boys only' },
  { value: 'girls', label: 'Girls only' },
  { value: 'mixed', label: 'Mixed' },
]

export const ROOM_TYPES = [
  { value: 'single', label: 'Single room' },
  { value: 'double', label: 'Double room' },
  { value: 'shared', label: 'Shared room' },
]

export const AMENITIES = [
  { value: 'wifi', label: 'Wi-Fi' },
  { value: 'generator', label: 'Generator 24/7' },
  { value: 'ac', label: 'AC' },
  { value: 'furnished', label: 'Furnished' },
  { value: 'laundry', label: 'Laundry' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'parking', label: 'Parking' },
  { value: 'security', label: 'Security' },
]

export const CITIES = ['Beirut', 'Jbeil', 'Tripoli', 'Saida', 'Zahle']

// Values match the "sort" query of GET /api/dorms
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Recently confirmed' },
  { value: 'price_asc', label: 'Rent: low to high' },
  { value: 'price_desc', label: 'Rent: high to low' },
  { value: 'distance', label: 'Closest to campus' },
]

// The saved dorms are sorted in the page, so these values are not sent to the backend
export const SAVED_SORT_OPTIONS = [
  { value: 'recent', label: 'Recently saved' },
  { value: 'price', label: 'Lowest total cost' },
  { value: 'distance', label: 'Closest to campus' },
]

// Values match notifications.type
export const NOTIFICATION_TYPES = {
  INQUIRY_REPLY: 'inquiry_reply',
  NEW_INQUIRY: 'new_inquiry',
  PRICE_DROP: 'price_drop',
  DORM_AVAILABLE: 'dorm_available',
  ROOMMATE_REQUEST: 'roommate_request',
  REVIEW_REPLY: 'review_reply',
  LISTING_APPROVED: 'listing_approved',
  LISTING_REJECTED: 'listing_rejected',
  AVAILABILITY_REMINDER: 'availability_reminder',
}

// Average speeds and costs for commute estimates (no routing APIs). The fares are estimates: update them if prices change.
// farePerTrip: paid for each one-way trip. costPerKm: fuel for your own car.
export const TRANSPORT_MODES = [
  { value: 'walk', label: 'Walking', speedKmh: 5, farePerTrip: 0, costPerKm: 0 },
  { value: 'service', label: 'Service taxi', speedKmh: 25, farePerTrip: 1.5, costPerKm: 0 },
  { value: 'van', label: 'Van / bus', speedKmh: 20, farePerTrip: 1, costPerKm: 0 },
  { value: 'car', label: 'Own car', speedKmh: 30, farePerTrip: 0, costPerKm: 0.1 },
]

export const SLEEP_SCHEDULES = [
  { value: 'early_bird', label: 'Early bird' },
  { value: 'night_owl', label: 'Night owl' },
  { value: 'flexible', label: 'Flexible' },
]

// The choices of the "Max budget" filter on the roommate screen, in $ per month
export const ROOMMATE_BUDGET_OPTIONS = [300, 400, 500, 600]

export const STUDY_HABITS = [
  { value: 'quiet_room', label: 'Quiet, in my room' },
  { value: 'with_music', label: 'With music on' },
  { value: 'library', label: 'Mostly at the library' },
  { value: 'group', label: 'In groups' },
]

// The reasons depend on what is reported (targetType in POST /api/reports)
export const REPORT_REASONS = {
  dorm: [
    { value: 'fake_listing', label: 'Fake listing' },
    { value: 'wrong_price', label: 'Wrong price' },
    { value: 'unavailable', label: 'Not available' },
    { value: 'unsafe', label: 'Unsafe' },
    { value: 'scam', label: 'Scam' },
    { value: 'other', label: 'Other' },
  ],
  user: [
    { value: 'harassment', label: 'Harassment' },
    { value: 'fake_profile', label: 'Fake profile' },
    { value: 'spam', label: 'Spam' },
    { value: 'other', label: 'Other' },
  ],
}

// badge: the color of this status in the Badge component
export const REQUEST_STATUSES = [
  { value: 'pending', label: 'Pending', badge: 'warning' },
  { value: 'accepted', label: 'Accepted', badge: 'success' },
  { value: 'rejected', label: 'Rejected', badge: 'danger' },
  { value: 'cancelled', label: 'Cancelled', badge: 'neutral' },
]

export const ROOMMATE_REQUEST_STATUSES = [
  { value: 'pending', label: 'Pending', badge: 'warning' },
  { value: 'accepted', label: 'Accepted', badge: 'success' },
  { value: 'declined', label: 'Declined', badge: 'danger' },
]

// value matches the fields of POST /api/dorms/:id/reviews
export const REVIEW_CATEGORIES = [
  { value: 'cleanliness', label: 'Cleanliness' },
  { value: 'value', label: 'Value for money' },
  { value: 'location', label: 'Location' },
  { value: 'owner', label: 'Owner' },
]

export const STUDY_YEARS = [
  { value: '1', label: 'Year 1' },
  { value: '2', label: 'Year 2' },
  { value: '3', label: 'Year 3' },
  { value: '4', label: 'Year 4' },
  { value: '5', label: 'Year 5+' },
]

// The monthly cost lines of the True Cost Calculator, in display order
export const COST_FIELDS = [
  { name: 'rent', label: 'Rent' },
  { name: 'generator', label: 'Generator' },
  { name: 'electricity', label: 'Electricity (EDL)' },
  { name: 'water', label: 'Water' },
  { name: 'internet', label: 'Internet' },
  { name: 'transport', label: 'Transport' },
  { name: 'food', label: 'Food' },
  { name: 'other', label: 'Other' },
]
