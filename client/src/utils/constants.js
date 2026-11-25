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

// Values match listings.genderPolicy in the ERD (who can live in the dorm).
// UniStay has no mixed dorms: every dorm is boys only or girls only.
export const GENDER_POLICIES = [
  { value: 'boys', label: 'Boys only' },
  { value: 'girls', label: 'Girls only' },
]

// Which dorms a student can live in: a male student → boys dorms, a female student → girls dorms
export const POLICY_FOR_GENDER = { male: 'boys', female: 'girls' }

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

export const CITIES = ['Beirut', 'Hadath', 'Jbeil', 'Tripoli', 'Saida', 'Zahle']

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

// "fake_listing" → "Fake listing", for any reason of any target type
export const REPORT_REASON_LABELS = Object.fromEntries([...REPORT_REASONS.dorm, ...REPORT_REASONS.user].map((reason) => [reason.value, reason.label]))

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
  { value: 'cancelled', label: 'Cancelled', badge: 'neutral' },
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

// Values match listings.status. badge: the color of this status in the Badge component.
export const LISTING_STATUSES = [
  { value: 'draft', label: 'Draft', badge: 'neutral' },
  { value: 'pending', label: 'Pending', badge: 'warning' },
  { value: 'approved', label: 'Approved', badge: 'success' },
  { value: 'rejected', label: 'Rejected', badge: 'danger' },
]

// The same rules as the server: at least 3 photos to submit, at most 8, 5 MB each
export const LISTING_PHOTO_LIMITS = {
  MIN: 3,
  MAX: 8,
  MAX_SIZE_MB: 5,
  TYPES: ['image/jpeg', 'image/png', 'image/webp'],
}

// After this many days without the owner confirming, a listing's availability counts as out of date
export const STALE_AFTER_DAYS = 30

// The same limits as the server rules for an owner's profile
export const OWNER_PROFILE_LIMITS = {
  BIO: 300,
  CONTACT_HOURS: 100,
}

// Values match listings.propertyType
export const PROPERTY_TYPES = [
  { value: 'dorm', label: 'Dorm' },
  { value: 'apartment', label: 'Apartment' },
  { value: 'studio', label: 'Studio' },
]

// The monthly extra costs an owner fills in. name is how each one is saved in listings.extraCosts.
export const LISTING_COST_FIELDS = [
  { key: 'generator', name: 'Generator', label: 'Generator' },
  { key: 'electricity', name: 'Electricity', label: 'Electricity (EDL)' },
  { key: 'water', name: 'Water', label: 'Water' },
  { key: 'internet', name: 'Internet', label: 'Internet' },
]

// The same limits as the server's listing rules (server/src/routes/owner.rules.js)
export const LISTING_LIMITS = {
  TITLE_MIN: 5,
  TITLE_MAX: 120,
  DESCRIPTION_MIN: 50,
  DESCRIPTION_MAX: 3000,
  CAPACITY_MAX: 20,
  RULES_MAX: 20,
  RULE_MAX_LENGTH: 200,
}

// After this many days without confirming, a listing disappears from search (the same 60 as server/src/utils/freshness.js)
export const HIDE_AFTER_DAYS = 60

// ---- Admin ----

// Values match users.role, for the admin's role filter
export const USER_ROLES = [
  { value: 'student', label: 'Student' },
  { value: 'owner', label: 'Owner' },
  { value: 'admin', label: 'Admin' },
]

// Values match users.status. "unverified" = the email link was not opened yet.
export const USER_STATUSES = [
  { value: 'active', label: 'Active', badge: 'success' },
  { value: 'suspended', label: 'Suspended', badge: 'danger' },
  { value: 'unverified', label: 'Email not verified', badge: 'neutral' },
]

// Values match verificationRequests.status ("approved" means the owner is verified).
// "unverified" is not saved anywhere: it means the owner never asked.
export const VERIFICATION_STATUSES = [
  { value: 'unverified', label: 'Not verified', badge: 'neutral' },
  { value: 'pending', label: 'Waiting for review', badge: 'warning' },
  { value: 'approved', label: 'Verified', badge: 'success' },
  { value: 'rejected', label: 'Rejected', badge: 'danger' },
]

// Values match reports.status
export const REPORT_STATUSES = [
  { value: 'open', label: 'Open', badge: 'warning' },
  { value: 'in_review', label: 'In review', badge: 'warning' },
  { value: 'resolved', label: 'Resolved', badge: 'success' },
  { value: 'dismissed', label: 'Dismissed', badge: 'neutral' },
]

// What the admin did about a report. Values match reports.resolution.action.
// targets: the kinds of reported things it fits (the same as ACTIONS_FOR_TARGET in server/src/services/adminReportActions.service.js).
// For a listing, "warn" and "suspend" are about its owner.
export const REPORT_ACTIONS = [
  { value: 'none', label: 'No action', hint: 'Close it without changing anything.', targets: ['listing', 'user', 'review'] },
  { value: 'warn', label: 'Warn', hint: 'They get a notification with your note.', targets: ['listing', 'user', 'review'] },
  { value: 'hide_listing', label: 'Hide listing', hint: 'Students stop seeing it in the search. The owner reads your note.', targets: ['listing'] },
  { value: 'suspend_user', label: 'Suspend user', hint: 'They can no longer log in. If they own listings, those are hidden.', targets: ['listing', 'user'] },
]

// The filter on the reports page. Values match reports.targetType ('' = all).
export const REPORT_TARGET_TYPES = [
  { value: '', label: 'All' },
  { value: 'listing', label: 'Dorm' },
  { value: 'user', label: 'User' },
]

// Every action in the activity log. label: for the log filter. verb: for a sentence like "Rana approved listing Sunny Studio".
// The same list as LOG_ACTIONS in server/src/services/log.service.js.
export const LOG_ACTIONS = [
  { value: 'listing_approved', label: 'Approved a listing', verb: 'approved listing' },
  { value: 'listing_rejected', label: 'Rejected a listing', verb: 'rejected listing' },
  { value: 'listing_hidden', label: 'Hid a listing', verb: 'hid listing' },
  { value: 'listing_unhidden', label: 'Showed a hidden listing again', verb: 'showed again listing' },
  { value: 'owner_reminded', label: 'Reminded an owner to confirm', verb: 'reminded the owner of' },
  { value: 'user_suspended', label: 'Suspended a user', verb: 'suspended' },
  { value: 'user_reactivated', label: 'Reactivated a user', verb: 'reactivated' },
  { value: 'owner_verified', label: 'Verified an owner', verb: 'verified owner' },
  { value: 'owner_rejected', label: 'Rejected an owner\'s verification', verb: 'rejected the verification of' },
  { value: 'report_resolved', label: 'Resolved a report', verb: 'resolved a report on' },
  { value: 'report_dismissed', label: 'Dismissed a report', verb: 'dismissed a report on' },
  { value: 'review_hidden', label: 'Hid a review', verb: 'hid a review of' },
  { value: 'review_restored', label: 'Restored a review', verb: 'restored a review of' },
  { value: 'university_created', label: 'Added a university', verb: 'added university' },
  { value: 'university_updated', label: 'Updated a university', verb: 'updated university' },
]

// The common reasons an admin rejects a listing. Choosing one fills the message box with its text,
// which the admin can still edit. The owner reads the message on their feedback page.
export const LISTING_REJECT_REASONS = [
  { value: 'photos', label: 'Unclear photos', message: 'Some photos are dark, blurry or do not show the real room. Please upload clear photos of the room, the bathroom and the kitchen.' },
  { value: 'costs', label: 'Missing costs', message: 'The extra costs are missing or unclear. Please add the monthly generator, electricity, water and internet costs, or say they are included in the rent.' },
  { value: 'location', label: 'Wrong location', message: 'The map pin or the address does not match. Please check the address and move the pin to the exact building.' },
  { value: 'misleading', label: 'Misleading info', message: 'Some details do not match the photos or the rest of the listing. Please correct the description so students know exactly what they get.' },
]

// What the admin checks before approving a listing. Only a reminder on the screen: it is not saved.
export const MODERATION_CHECKLIST = [
  { value: 'photos', label: 'Photos look real and match the description' },
  { value: 'price', label: 'Rent and extra costs are clear' },
  { value: 'address', label: 'Address and map pin are correct' },
  { value: 'rules', label: 'House rules are fair and legal' },
]

// Why an admin hides a review. The label is sent as the reason (plus the admin's extra words), and the student reads it.
// "Other" needs the extra words, because the label alone says nothing.
export const REVIEW_HIDE_REASONS = [
  { value: 'offensive', label: 'Offensive language' },
  { value: 'fake', label: 'Fake review' },
  { value: 'personal_info', label: 'Personal information' },
  { value: 'off_topic', label: 'Not about the dorm' },
  { value: 'other', label: 'Other' },
]
