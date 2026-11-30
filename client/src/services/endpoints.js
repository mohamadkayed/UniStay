export const AUTH_ENDPOINTS = {
  REGISTER: '/auth/register',
  VERIFY_EMAIL: (token) => `/auth/verify-email/${token}`,
  RESEND_VERIFICATION: '/auth/resend-verification',
  LOGIN: '/auth/login',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: (token) => `/auth/reset-password/${token}`,
  ME: '/auth/me',
}

export const UNIVERSITY_ENDPOINTS = {
  LIST: '/universities',
}

export const DORM_ENDPOINTS = {
  LIST: '/dorms',
  DETAILS: (dormId) => `/dorms/${dormId}`,
  REVIEWS: (dormId) => `/dorms/${dormId}/reviews`,
}

export const REQUEST_ENDPOINTS = {
  SEND: '/requests',
  MY: '/requests/my',
  DETAILS: (requestId) => `/requests/${requestId}`,
  MESSAGES: (requestId) => `/requests/${requestId}/messages`,
  CANCEL: (requestId) => `/requests/${requestId}/cancel`,
}

export const USER_ENDPOINTS = {
  PROFILE: '/users/me',
  PREFERENCES: '/users/me/preferences',
  ROOMMATE_PROFILE: '/users/me/roommate-profile',
  PASSWORD: '/users/me/password',
}

export const ROOMMATE_ENDPOINTS = {
  LIST: '/roommates',
  DETAILS: (userId) => `/roommates/${userId}`,
  SEND_REQUEST: (userId) => `/roommates/${userId}/request`,
  REQUESTS: '/roommates/requests',
  RESPOND: (requestId) => `/roommates/requests/${requestId}`,
  CANCEL: (requestId) => `/roommates/requests/${requestId}/cancel`,
}

export const REPORT_ENDPOINTS = {
  CREATE: '/reports',
}

export const SAVED_ENDPOINTS = {
  LIST: '/users/saved',
  TOGGLE: (dormId) => `/users/saved/${dormId}`,
}

export const NOTIFICATION_ENDPOINTS = {
  LIST: '/notifications',
  MARK_AS_READ: (notificationId) => `/notifications/${notificationId}/read`,
  MARK_ALL_AS_READ: '/notifications/read-all',
}

export const OWNER_ENDPOINTS = {
  STATS: '/owner/stats',
  LISTINGS: '/owner/listings',
  LISTING: (listingId) => `/owner/listings/${listingId}`,
  LISTING_PROOF: (listingId) => `/owner/listings/${listingId}/proof`,
  PHOTOS: (listingId) => `/owner/listings/${listingId}/photos`,
  PHOTO: (listingId, fileName) => `/owner/listings/${listingId}/photos/${fileName}`,
  SUBMIT: (listingId) => `/owner/listings/${listingId}/submit`,
  AVAILABILITY: (listingId) => `/owner/listings/${listingId}/availability`,
  REQUESTS: '/owner/requests',
  REQUEST: (requestId) => `/owner/requests/${requestId}`,
  REVIEWS: '/owner/reviews',
  REVIEW_REPLY: (reviewId) => `/reviews/${reviewId}/reply`,
  VERIFICATION: '/owner/verification',
}

export const ADMIN_ENDPOINTS = {
  STATS: '/admin/stats',
  USERS: '/admin/users',
  USER: (userId) => `/admin/users/${userId}`,
  USER_STATUS: (userId) => `/admin/users/${userId}/status`,
  VERIFICATIONS: '/admin/verifications',
  VERIFICATION: (userId) => `/admin/verifications/${userId}`,
  VERIFICATION_DOCUMENT: (userId) => `/admin/verifications/${userId}/document`,
  PENDING_LISTINGS: '/admin/listings/pending',
  STALE_LISTINGS: '/admin/listings/stale',
  REMIND_OWNERS: '/admin/listings/remind',
  LISTING: (listingId) => `/admin/listings/${listingId}`,
  LISTING_REVIEW: (listingId) => `/admin/listings/${listingId}/review`,
  LISTING_PROOF: (listingId) => `/admin/listings/${listingId}/proof`,
  LISTING_VISIBILITY: (listingId) => `/admin/listings/${listingId}/visibility`,
  REPORTS: '/admin/reports',
  REPORT: (reportId) => `/admin/reports/${reportId}`,
  REVIEWS: '/admin/reviews',
  REVIEW_VISIBILITY: (reviewId) => `/admin/reviews/${reviewId}/visibility`,
  UNIVERSITIES: '/admin/universities',
  UNIVERSITY: (universityId) => `/admin/universities/${universityId}`,
  UNIVERSITY_CAMPUSES: (universityId) => `/admin/universities/${universityId}/campuses`,
  CAMPUS: (campusId) => `/admin/campuses/${campusId}`,
  LOGS: '/admin/logs',
}

