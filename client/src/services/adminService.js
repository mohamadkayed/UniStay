import api from './api'
import { ADMIN_ENDPOINTS } from './endpoints'

// Every admin endpoint. The server checks that the logged-in user is an admin on each one.
// Lists take a filters object, e.g. { status: 'open', page: 2 }; empty values are not sent.

// Sends only the filters that have a value, so the URL stays clean (?status=open, not ?status=&role=)
function cleanFilters(filters) {
  return Object.fromEntries(Object.entries(filters).filter(([, value]) => value !== '' && value !== null && value !== undefined))
}

async function getData(url, filters = {}) {
  const response = await api.get(url, { params: cleanFilters(filters) })
  return response.data
}

// Resolves to { students, owners, suspendedUsers, listingsByStatus, staleListings, hiddenListings,
// openReports, pendingVerifications, hiddenReviews, freshness: { staleDays, hideDays } }
export function getAdminStats() {
  return getData(ADMIN_ENDPOINTS.STATS)
}

// ---- Users ----

// filters: { search (name or email), role, status, page }
export function getUsers(filters) {
  return getData(ADMIN_ENDPOINTS.USERS, filters)
}
// The profile + counts: listings, requests, reviews, reports against them
export function getUser(userId) {
  return getData(ADMIN_ENDPOINTS.USER(userId))
}

// status: 'active' or 'suspended'. The server refuses the admin's own account and other admins.
export async function setUserStatus(userId, status, reason) {
  const response = await api.patch(ADMIN_ENDPOINTS.USER_STATUS(userId), { status, reason })
  return response.data
}

// ---- Owner verification ----

// Owners whose verification request is waiting
export function getVerifications(filters) {
  return getData(ADMIN_ENDPOINTS.VERIFICATIONS, filters)
}

// The document is private, so it comes through the API (with the admin's token) as a file (blob)
export async function getVerificationDocument(userId) {
  const response = await api.get(ADMIN_ENDPOINTS.VERIFICATION_DOCUMENT(userId), { responseType: 'blob' })
  return response.data
}

// status: 'approved' (the owner becomes verified) or 'rejected'
export async function reviewVerification(userId, status, note) {
  const response = await api.patch(ADMIN_ENDPOINTS.VERIFICATION(userId), { status, note })
  return response.data
}

// ---- Listings ----

// The moderation queue, oldest submitted first
export function getPendingListings(filters) {
  return getData(ADMIN_ENDPOINTS.PENDING_LISTINGS, filters)
}
// Approved listings not confirmed for STALE_DAYS
export function getStaleListings(filters) {
  return getData(ADMIN_ENDPOINTS.STALE_LISTINGS, filters)
}
// Any status: full listing + owner + adminFeedback
export function getAdminListing(listingId) {
  return getData(ADMIN_ENDPOINTS.LISTING(listingId))
}

// The owner's deed or lease of this listing. It is private, so it comes through the API (with the admin's token) as a file (blob).
export async function getListingProof(listingId) {
  const response = await api.get(ADMIN_ENDPOINTS.LISTING_PROOF(listingId), { responseType: 'blob' })
  return response.data
}

// decision: 'approved' or 'rejected'. The message is required when rejecting.
export async function reviewListing(listingId, decision, message) {
  const response = await api.patch(ADMIN_ENDPOINTS.LISTING_REVIEW(listingId), { decision, message })
  return response.data
}

export async function remindOwners(listingIds) {
  const response = await api.post(ADMIN_ENDPOINTS.REMIND_OWNERS, { listingIds })
  return response.data
}

export async function setListingVisibility(listingId, isHidden, reason) {
  const response = await api.patch(ADMIN_ENDPOINTS.LISTING_VISIBILITY(listingId), { isHidden, reason })
  return response.data
}

// ---- Reports ----

// filters: { status, targetType, page }
export function getReports(filters) {
  return getData(ADMIN_ENDPOINTS.REPORTS, filters)
}
// The report + reporter + target summary + other reports on the same target
export function getReport(reportId) {
  return getData(ADMIN_ENDPOINTS.REPORT(reportId))
}

// status: 'resolved' or 'dismissed'. action: one of REPORT_ACTIONS (constants.js)
export async function resolveReport(reportId, { status, action, note }) {
  const response = await api.patch(ADMIN_ENDPOINTS.REPORT(reportId), { status, action, note })
  return response.data
}

// ---- Reviews ----

// filters: { visibility ('visible' or 'hidden'), maxRating, listingId, page }
export function getAdminReviews(filters) {
  return getData(ADMIN_ENDPOINTS.REVIEWS, filters)
}

export async function setReviewVisibility(reviewId, isHidden, reason) {
  const response = await api.patch(ADMIN_ENDPOINTS.REVIEW_VISIBILITY(reviewId), { isHidden, reason })
  return response.data
}

// ---- Platform data (universities and their campuses) ----

// Every university, active or not, each with its campuses and how many students and listings point to each campus
export function getAdminUniversities() {
  return getData(ADMIN_ENDPOINTS.UNIVERSITIES)
}

// university: { name, shortName }. A new one starts active, with no campus yet.
export async function createUniversity(university) {
  const response = await api.post(ADMIN_ENDPOINTS.UNIVERSITIES, university)
  return response.data
}

// university: { name, shortName, isActive }. Universities are deactivated, never deleted.
export async function updateUniversity(universityId, university) {
  const response = await api.put(ADMIN_ENDPOINTS.UNIVERSITY(universityId), university)
  return response.data
}

// campus: { name, city, lat, lng }
export async function createCampus(universityId, campus) {
  const response = await api.post(ADMIN_ENDPOINTS.UNIVERSITY_CAMPUSES(universityId), campus)
  return response.data
}

// campus: { name, city, lat, lng, isActive }
export async function updateCampus(campusId, campus) {
  const response = await api.put(ADMIN_ENDPOINTS.CAMPUS(campusId), campus)
  return response.data
}

// ---- Activity log ----

// filters: { action, adminId, from, to (dates as "YYYY-MM-DD"), page }
export function getActivityLog(filters) {
  return getData(ADMIN_ENDPOINTS.LOGS, filters)
}
