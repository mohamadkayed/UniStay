import { decideReport as decideReportService } from '../services/adminReportActions.service.js'
import { getReportDetails, listReports } from '../services/adminReports.service.js'
import { listStaleListings, remindListingOwners, setListingVisibility } from '../services/adminFreshness.service.js'
import { getListingForAdmin, listPendingListings, reviewListing as decideListing } from '../services/adminListings.service.js'
import { listAdminReviews, setReviewVisibility } from '../services/adminReviews.service.js'
import { createCampus, createUniversity, listUniversitiesForAdmin, updateCampus, updateUniversity } from '../services/adminUniversities.service.js'
import { getLogs } from '../services/adminLogs.service.js'
import { getAdminStats } from '../services/adminStats.service.js'
import { decideVerification, getDocumentFile, listPendingVerifications } from '../services/adminVerifications.service.js'
import { setUserStatus } from '../services/adminUserStatus.service.js'
import { getUserDetails, listUsers } from '../services/adminUsers.service.js'

// Every function here runs after auth + requireRole('admin'), so req.user is always an admin

export async function getStats(req, res) {
  res.json(await getAdminStats())
}

// query: action, adminId, from, to, page, limit (the dashboard asks for limit=8)
export async function getActivityLog(req, res) {
  res.json(await getLogs(req.query))
}

// query: search, role, status, page
export async function getUsers(req, res) {
  res.json(await listUsers(req.query))
}

export async function getUser(req, res) {
  res.json(await getUserDetails(req.params.id))
}

// body: { status, reason }. req.user is passed so the service can refuse "suspend yourself"
export async function changeUserStatus(req, res) {
  res.json(await setUserStatus(req.user, req.params.id, req.body))
}

export async function getVerifications(req, res) {
  res.json(await listPendingVerifications(req.query))
}

// Sends the private file itself (not JSON). "inline" lets the browser show a PDF or image instead of downloading it.
export async function getVerificationDocument(req, res) {
  const { filePath, downloadName } = await getDocumentFile(req.params.userId)
  res.attachment(downloadName)
  res.set('Content-Disposition', res.get('Content-Disposition').replace('attachment', 'inline'))
  res.sendFile(filePath)
}

// body: { status: 'approved' or 'rejected', note }
export async function reviewVerification(req, res) {
  res.json(await decideVerification(req.user, req.params.userId, req.body))
}

// The moderation queue, oldest submitted first
export async function getPendingListings(req, res) {
  res.json(await listPendingListings(req.query))
}

export async function getListing(req, res) {
  res.json(await getListingForAdmin(req.params.id))
}

// body: { decision: 'approved' or 'rejected', message }. Answers { status, nextListingId }
export async function reviewListing(req, res) {
  res.json(await decideListing(req.user, req.params.id, req.body))
}

// Stale live listings + the ones an admin hid, with the freshness rules for the rules card
export async function getStaleListings(req, res) {
  res.json(await listStaleListings(req.query))
}

// body: { listingIds }. Answers { ownersNotified, listings }
export async function remindOwners(req, res) {
  res.json(await remindListingOwners(req.user, req.body.listingIds))
}

// body: { isHidden, reason }
export async function changeListingVisibility(req, res) {
  res.json(await setListingVisibility(req.user, req.params.id, req.body))
}

// query: status (open, resolved, dismissed), targetType, page
export async function getReports(req, res) {
  res.json(await listReports(req.query))
}

export async function getReport(req, res) {
  res.json(await getReportDetails(req.params.id))
}

// body: { status: 'resolved' or 'dismissed', action, note }. Answers { status, action, reportsClosed }
export async function decideReport(req, res) {
  res.json(await decideReportService(req.user, req.params.id, req.body))
}

// query: visibility, maxRating, listingId, page
export async function getReviews(req, res) {
  res.json(await listAdminReviews(req.query))
}

// body: { isHidden, reason }. Answers { _id, status }
export async function changeReviewVisibility(req, res) {
  res.json(await setReviewVisibility(req.user, req.params.id, req.body))
}

export async function getUniversities(req, res) {
  res.json(await listUniversitiesForAdmin())
}

// body: { name, shortName }
export async function addUniversity(req, res) {
  res.status(201).json(await createUniversity(req.user, req.body))
}

// body: { name, shortName, isActive }
export async function editUniversity(req, res) {
  res.json(await updateUniversity(req.user, req.params.id, req.body))
}

// body: { name, city, lat, lng }. :id is the university
export async function addCampus(req, res) {
  res.status(201).json(await createCampus(req.user, req.params.id, req.body))
}

// body: { name, city, lat, lng, isActive }
export async function editCampus(req, res) {
  res.json(await updateCampus(req.user, req.params.id, req.body))
}
