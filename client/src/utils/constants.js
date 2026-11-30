import { t } from './i18n'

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

// label is what people read, in the chosen language (t). value is what is saved, always in English.
// Values match users.gender in the ERD
export const GENDERS = [
  { value: 'male', label: t('Male') },
  { value: 'female', label: t('Female') },
]

// Values match listings.genderPolicy in the ERD (who can live in the dorm).
// UniStay has no mixed dorms: every dorm is boys only or girls only.
export const GENDER_POLICIES = [
  { value: 'boys', label: t('Boys only') },
  { value: 'girls', label: t('Girls only') },
]

// Which dorms a student can live in: a male student → boys dorms, a female student → girls dorms
export const POLICY_FOR_GENDER = { male: 'boys', female: 'girls' }

export const ROOM_TYPES = [
  { value: 'single', label: t('Single room') },
  { value: 'double', label: t('Double room') },
  { value: 'shared', label: t('Shared room') },
]

export const AMENITIES = [
  { value: 'wifi', label: t('Wi-Fi') },
  { value: 'generator', label: t('Generator 24/7') },
  { value: 'ac', label: t('AC') },
  { value: 'furnished', label: t('Furnished') },
  { value: 'laundry', label: t('Laundry') },
  { value: 'kitchen', label: t('Kitchen') },
  { value: 'parking', label: t('Parking') },
  { value: 'security', label: t('Security') },
]

export const CITIES = ['Beirut', 'Hadath', 'Jbeil', 'Tripoli', 'Saida', 'Zahle']

// Values match the "sort" query of GET /api/dorms
export const SORT_OPTIONS = [
  { value: 'newest', label: t('Recently confirmed') },
  { value: 'price_asc', label: t('Rent: low to high') },
  { value: 'price_desc', label: t('Rent: high to low') },
  { value: 'distance', label: t('Closest to campus') },
]

// The saved dorms are sorted in the page, so these values are not sent to the backend
export const SAVED_SORT_OPTIONS = [
  { value: 'recent', label: t('Recently saved') },
  { value: 'price', label: t('Lowest total cost') },
  { value: 'distance', label: t('Closest to campus') },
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
  { value: 'walk', label: t('Walking'), speedKmh: 5, farePerTrip: 0, costPerKm: 0 },
  { value: 'service', label: t('Service taxi'), speedKmh: 25, farePerTrip: 1.5, costPerKm: 0 },
  { value: 'van', label: t('Van / bus'), speedKmh: 20, farePerTrip: 1, costPerKm: 0 },
  { value: 'car', label: t('Own car'), speedKmh: 30, farePerTrip: 0, costPerKm: 0.1 },
]

export const SLEEP_SCHEDULES = [
  { value: 'early_bird', label: t('Early bird') },
  { value: 'night_owl', label: t('Night owl') },
  { value: 'flexible', label: t('Flexible') },
]

// The choices of the "Max budget" filter on the roommate screen, in $ per month
export const ROOMMATE_BUDGET_OPTIONS = [300, 400, 500, 600]

export const STUDY_HABITS = [
  { value: 'quiet_room', label: t('Quiet, in my room') },
  { value: 'with_music', label: t('With music on') },
  { value: 'library', label: t('Mostly at the library') },
  { value: 'group', label: t('In groups') },
]

// The reasons depend on what is reported (targetType in POST /api/reports)
export const REPORT_REASONS = {
  dorm: [
    { value: 'fake_listing', label: t('Fake listing') },
    { value: 'wrong_price', label: t('Wrong price') },
    { value: 'unavailable', label: t('Not available') },
    { value: 'unsafe', label: t('Unsafe') },
    { value: 'scam', label: t('Scam') },
    { value: 'other', label: t('Other') },
  ],
  user: [
    { value: 'harassment', label: t('Harassment') },
    { value: 'fake_profile', label: t('Fake profile') },
    { value: 'spam', label: t('Spam') },
    { value: 'other', label: t('Other') },
  ],
}

// "fake_listing" → "Fake listing", for any reason of any target type
export const REPORT_REASON_LABELS = Object.fromEntries([...REPORT_REASONS.dorm, ...REPORT_REASONS.user].map((reason) => [reason.value, reason.label]))

// badge: the color of this status in the Badge component
export const REQUEST_STATUSES = [
  { value: 'pending', label: t('Pending'), badge: 'warning' },
  { value: 'accepted', label: t('Accepted'), badge: 'success' },
  { value: 'rejected', label: t('Rejected'), badge: 'danger' },
  { value: 'cancelled', label: t('Cancelled'), badge: 'neutral' },
]

export const ROOMMATE_REQUEST_STATUSES = [
  { value: 'pending', label: t('Pending'), badge: 'warning' },
  { value: 'accepted', label: t('Accepted'), badge: 'success' },
  { value: 'declined', label: t('Declined'), badge: 'danger' },
  { value: 'cancelled', label: t('Cancelled'), badge: 'neutral' },
]

// value matches the fields of POST /api/dorms/:id/reviews
export const REVIEW_CATEGORIES = [
  { value: 'cleanliness', label: t('Cleanliness') },
  { value: 'value', label: t('Value for money') },
  { value: 'location', label: t('Location') },
  { value: 'owner', label: t('Owner') },
]

export const STUDY_YEARS = [
  { value: '1', label: t('Year 1') },
  { value: '2', label: t('Year 2') },
  { value: '3', label: t('Year 3') },
  { value: '4', label: t('Year 4') },
  { value: '5', label: t('Year 5+') },
]

// The monthly cost lines of the True Cost Calculator, in display order
export const COST_FIELDS = [
  { name: 'rent', label: t('Rent') },
  { name: 'generator', label: t('Generator') },
  { name: 'electricity', label: t('Electricity (EDL)') },
  { name: 'water', label: t('Water') },
  { name: 'internet', label: t('Internet') },
  { name: 'transport', label: t('Transport') },
  { name: 'food', label: t('Food') },
  { name: 'other', label: t('Other') },
]

// Values match listings.status. badge: the color of this status in the Badge component.
export const LISTING_STATUSES = [
  { value: 'draft', label: t('Draft'), badge: 'neutral' },
  { value: 'pending', label: t('Pending'), badge: 'warning' },
  { value: 'approved', label: t('Approved'), badge: 'success' },
  { value: 'rejected', label: t('Rejected'), badge: 'danger' },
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
  { value: 'dorm', label: t('Dorm') },
  { value: 'apartment', label: t('Apartment') },
  { value: 'studio', label: t('Studio') },
]

// The monthly extra costs an owner fills in. name is how each one is saved in listings.extraCosts.
export const LISTING_COST_FIELDS = [
  { key: 'generator', name: 'Generator', label: t('Generator') },
  { key: 'electricity', name: 'Electricity', label: t('Electricity (EDL)') },
  { key: 'water', name: 'Water', label: t('Water') },
  { key: 'internet', name: 'Internet', label: t('Internet') },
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
  { value: 'student', label: t('Student') },
  { value: 'owner', label: t('Owner') },
  { value: 'admin', label: t('Admin') },
]

// Values match users.status. "unverified" = the email link was not opened yet.
export const USER_STATUSES = [
  { value: 'active', label: t('Active'), badge: 'success' },
  { value: 'suspended', label: t('Suspended'), badge: 'danger' },
  { value: 'unverified', label: t('Email not verified'), badge: 'neutral' },
]

// Values match verificationRequests.status ("approved" means the owner is verified).
// "unverified" is not saved anywhere: it means the owner never asked.
export const VERIFICATION_STATUSES = [
  { value: 'unverified', label: t('Not verified'), badge: 'neutral' },
  { value: 'pending', label: t('Waiting for review'), badge: 'warning' },
  { value: 'approved', label: t('Verified'), badge: 'success' },
  { value: 'rejected', label: t('Rejected'), badge: 'danger' },
]

// Values match reports.status
export const REPORT_STATUSES = [
  { value: 'open', label: t('Open'), badge: 'warning' },
  { value: 'in_review', label: t('In review'), badge: 'warning' },
  { value: 'resolved', label: t('Resolved'), badge: 'success' },
  { value: 'dismissed', label: t('Dismissed'), badge: 'neutral' },
]

// What the admin did about a report. Values match reports.resolution.action.
// targets: the kinds of reported things it fits (the same as ACTIONS_FOR_TARGET in server/src/services/adminReportActions.service.js).
// For a listing, "warn" and "suspend" are about its owner.
export const REPORT_ACTIONS = [
  { value: 'none', label: t('No action'), hint: t('Close it without changing anything.'), targets: ['listing', 'user', 'review'] },
  { value: 'warn', label: t('Warn'), hint: t('They get a notification with your note.'), targets: ['listing', 'user', 'review'] },
  { value: 'hide_listing', label: t('Hide listing'), hint: t('Students stop seeing it in the search. The owner reads your note.'), targets: ['listing'] },
  { value: 'suspend_user', label: t('Suspend user'), hint: t('They can no longer log in. If they own listings, those are hidden.'), targets: ['listing', 'user'] },
]

// The filter on the reports page. Values match reports.targetType ('' = all).
export const REPORT_TARGET_TYPES = [
  { value: '', label: t('All') },
  { value: 'listing', label: t('Dorm') },
  { value: 'user', label: t('User') },
]

// Every action in the activity log. label: for the log filter. verb: for a sentence like "Rana approved listing Sunny Studio".
// The same list as LOG_ACTIONS in server/src/services/log.service.js.
export const LOG_ACTIONS = [
  { value: 'listing_approved', label: t('Approved a listing'), verb: t('approved listing') },
  { value: 'listing_rejected', label: t('Rejected a listing'), verb: t('rejected listing') },
  { value: 'listing_hidden', label: t('Hid a listing'), verb: t('hid listing') },
  { value: 'listing_unhidden', label: t('Showed a hidden listing again'), verb: t('showed again listing') },
  { value: 'owner_reminded', label: t('Reminded an owner to confirm'), verb: t('reminded the owner of') },
  { value: 'user_suspended', label: t('Suspended a user'), verb: t('suspended user') },
  { value: 'user_reactivated', label: t('Reactivated a user'), verb: t('reactivated user') },
  { value: 'owner_verified', label: t('Verified an owner'), verb: t('verified owner') },
  { value: 'owner_rejected', label: t('Rejected an owner\'s verification'), verb: t('rejected the verification of') },
  { value: 'report_resolved', label: t('Resolved a report'), verb: t('resolved a report on') },
  { value: 'report_dismissed', label: t('Dismissed a report'), verb: t('dismissed a report on') },
  { value: 'review_hidden', label: t('Hid a review'), verb: t('hid a review of') },
  { value: 'review_restored', label: t('Restored a review'), verb: t('restored a review of') },
  { value: 'university_created', label: t('Added a university'), verb: t('added university') },
  { value: 'university_updated', label: t('Updated a university'), verb: t('updated university') },
]

// The common reasons an admin rejects a listing. Choosing one fills the message box with its text,
// which the admin can still edit. The owner reads the message on their feedback page.
export const LISTING_REJECT_REASONS = [
  { value: 'photos', label: t('Unclear photos'), message: t('Some photos are dark, blurry or do not show the real room. Please upload clear photos of the room, the bathroom and the kitchen.') },
  { value: 'costs', label: t('Missing costs'), message: t('The extra costs are missing or unclear. Please add the monthly generator, electricity, water and internet costs, or say they are included in the rent.') },
  { value: 'location', label: t('Wrong location'), message: t('The map pin or the address does not match. Please check the address and move the pin to the exact building.') },
  { value: 'misleading', label: t('Misleading info'), message: t('Some details do not match the photos or the rest of the listing. Please correct the description so students know exactly what they get.') },
]

// What the admin checks before approving a listing. Only a reminder on the screen: it is not saved.
export const MODERATION_CHECKLIST = [
  { value: 'photos', label: t('Photos look real and match the description') },
  { value: 'price', label: t('Rent and extra costs are clear') },
  { value: 'address', label: t('Address and map pin are correct') },
  { value: 'proof', label: t('The deed or lease shows the owner may rent this place') },
  { value: 'rules', label: t('House rules are fair and legal') },
]

// Why an admin hides a review. The label is sent as the reason (plus the admin's extra words), and the student reads it.
// "Other" needs the extra words, because the label alone says nothing.
export const REVIEW_HIDE_REASONS = [
  { value: 'offensive', label: t('Offensive language') },
  { value: 'fake', label: t('Fake review') },
  { value: 'personal_info', label: t('Personal information') },
  { value: 'off_topic', label: t('Not about the dorm') },
  { value: 'other', label: t('Other') },
]
