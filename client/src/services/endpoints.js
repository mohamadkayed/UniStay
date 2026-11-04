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
