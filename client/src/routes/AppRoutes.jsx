import { lazy, Suspense } from 'react'
import { Routes, Route } from 'react-router-dom'
import GuestRoute from '../components/common/GuestRoute'
import ProtectedRoute from '../components/common/ProtectedRoute'
import Loader from '../components/ui/Loader'
import MainLayout from '../layout/MainLayout'
import Landing from '../pages/landing/Landing'
import ForgotPassword from '../pages/auth/ForgotPassword'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import ResetPassword from '../pages/auth/ResetPassword'
import VerifyEmail from '../pages/auth/VerifyEmail'
import CostCalculator from '../pages/calculator/CostCalculator'
import DormDetails from '../pages/dorms/DormDetails'
import SearchDorms from '../pages/dorms/SearchDorms'
import NotFoundPage from '../pages/notFound/NotFoundPage'
import { ROLES } from '../utils/constants'
import { ADMIN_PAGES } from '../layout/sidebarLinks'

// Admin pages that have their real screen (the others still show a placeholder)
const BUILT_ADMIN_PAGES = ['/admin/users', '/admin/verifications', '/admin/moderation', '/admin/stale', '/admin/reports', '/admin/reviews', '/admin/platform-data', '/admin/logs']

// Code splitting: the pages below are only downloaded the first time someone opens them.
// So a visitor or a student never downloads the owner pages.
// Public pages (landing, search, dorm details, login...) stay in the main file so they open instantly.
const WriteReview = lazy(() => import('../pages/dorms/WriteReview'))
const Notifications = lazy(() => import('../pages/notifications/Notifications'))
const Report = lazy(() => import('../pages/reports/Report'))
const MyRequests = lazy(() => import('../pages/student/MyRequests'))
const RoommateMatching = lazy(() => import('../pages/roommates/RoommateMatching'))
const RoommateProfile = lazy(() => import('../pages/roommates/RoommateProfile'))
const Profile = lazy(() => import('../pages/student/Profile'))
const Recommendations = lazy(() => import('../pages/student/Recommendations'))
const SavedDorms = lazy(() => import('../pages/student/SavedDorms'))
const StudentDashboard = lazy(() => import('../pages/student/StudentDashboard'))
const DashboardPlaceholder = lazy(() => import('../pages/dashboard/DashboardPlaceholder'))
const AdminDashboard = lazy(() => import('../pages/admin/AdminDashboard'))
const UsersTable = lazy(() => import('../pages/admin/UsersTable'))
const OwnerVerification = lazy(() => import('../pages/admin/OwnerVerification'))
const PendingDorms = lazy(() => import('../pages/admin/PendingDorms'))
const ModerationReview = lazy(() => import('../pages/admin/ModerationReview'))
const StaleListings = lazy(() => import('../pages/admin/StaleListings'))
const ReportsList = lazy(() => import('../pages/admin/ReportsList'))
const ReportDetails = lazy(() => import('../pages/admin/ReportDetails'))
const ReviewModeration = lazy(() => import('../pages/admin/ReviewModeration'))
const PlatformData = lazy(() => import('../pages/admin/PlatformData'))
const ActivityLog = lazy(() => import('../pages/admin/ActivityLog'))
const OwnerDashboard = lazy(() => import('../pages/owner/OwnerDashboard'))
const AdminFeedback = lazy(() => import('../pages/owner/AdminFeedback'))
const AvailabilityConfirm = lazy(() => import('../pages/owner/AvailabilityConfirm'))
const DormForm = lazy(() => import('../pages/owner/DormForm'))
const ListingPreview = lazy(() => import('../pages/owner/ListingPreview'))
const MyListings = lazy(() => import('../pages/owner/MyListings'))
const OwnerProfile = lazy(() => import('../pages/owner/OwnerProfile'))
const OwnerRequests = lazy(() => import('../pages/owner/OwnerRequests'))
const OwnerReviews = lazy(() => import('../pages/owner/OwnerReviews'))
const CompareDorms = lazy(() => import('../pages/dorms/CompareDorms'))
const CommuteComparison = lazy(() => import('../pages/dorms/CommuteComparison'))

// The map of the whole site: URL -> page.
// GuestRoute = only for logged-out users. ProtectedRoute = only for logged-in users (and given roles).
function AppRoutes() {
  return (
    // Suspense shows the spinner while a lazy page is being downloaded
    <Suspense fallback={<div className="py-32"><Loader size={36} label="Loading page" /></div>}>
    <Routes>
      {/* Auth screens have their own full-page layout (no navbar) */}
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/verify-email/sent" element={<VerifyEmail />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />

      {/* Dashboards: only for logged-in users with the right role */}
      <Route
        path="/student"
        element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><StudentDashboard /></ProtectedRoute>}
      />
      <Route path="/student/profile" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><Profile /></ProtectedRoute>} />
      <Route path="/student/recommendations" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><Recommendations /></ProtectedRoute>} />
      <Route path="/student/wishlist" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><SavedDorms /></ProtectedRoute>} />
      {/* The ? makes the id optional: with an id, that conversation is open */}
      <Route path="/student/requests/:requestId?" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><MyRequests /></ProtectedRoute>} />
      <Route path="/roommates" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><RoommateMatching /></ProtectedRoute>} />
      <Route path="/roommates/:userId" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><RoommateProfile /></ProtectedRoute>} />
      <Route path="/compare" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><CompareDorms /></ProtectedRoute>} />
      <Route path="/commute" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><CommuteComparison /></ProtectedRoute>} />
      <Route
        path="/owner"
        element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><OwnerDashboard /></ProtectedRoute>}
      />
      <Route path="/owner/listings" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><MyListings /></ProtectedRoute>} />
      <Route path="/owner/listings/new" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><DormForm /></ProtectedRoute>} />
      <Route path="/owner/listings/:id/edit" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><DormForm /></ProtectedRoute>} />
      <Route path="/owner/listings/:id/preview" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><ListingPreview /></ProtectedRoute>} />
      <Route path="/owner/listings/:id/feedback" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><AdminFeedback /></ProtectedRoute>} />
      <Route path="/owner/availability" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><AvailabilityConfirm /></ProtectedRoute>} />
      <Route path="/owner/requests/:requestId?" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><OwnerRequests /></ProtectedRoute>} />
      <Route path="/owner/reviews" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><OwnerReviews /></ProtectedRoute>} />
      <Route path="/owner/profile" element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><OwnerProfile /></ProtectedRoute>} />
      <Route
        path="/admin"
        element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><AdminDashboard /></ProtectedRoute>}
      />
      <Route path="/admin/users" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><UsersTable /></ProtectedRoute>} />
      <Route path="/admin/verifications" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><OwnerVerification /></ProtectedRoute>} />
      <Route path="/admin/moderation" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><PendingDorms /></ProtectedRoute>} />
      <Route path="/admin/moderation/:id" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><ModerationReview /></ProtectedRoute>} />
      <Route path="/admin/stale" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><StaleListings /></ProtectedRoute>} />
      <Route path="/admin/reports" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><ReportsList /></ProtectedRoute>} />
      <Route path="/admin/reports/:id" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><ReportDetails /></ProtectedRoute>} />
      <Route path="/admin/reviews" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><ReviewModeration /></ProtectedRoute>} />
      <Route path="/admin/platform-data" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><PlatformData /></ProtectedRoute>} />
      <Route path="/admin/logs" element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><ActivityLog /></ProtectedRoute>} />
      {/* The admin screens not built yet get a placeholder each (the list lives in layout/sidebarLinks.js) */}
      {ADMIN_PAGES.filter((page) => !BUILT_ADMIN_PAGES.includes(page.path)).map((page) => (
        <Route key={page.path} path={page.path}
          element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><DashboardPlaceholder title={page.title} message="This screen is coming soon." /></ProtectedRoute>} />
      ))}

      {/* Pages with the navbar and footer. They are drawn inside MainLayout's <Outlet />. */}
      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/search" element={<SearchDorms />} />
        <Route path="/dorms/:id" element={<DormDetails />} />
        <Route path="/dorms/:id/review" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><WriteReview /></ProtectedRoute>} />
        <Route path="/report/:type/:id" element={<ProtectedRoute><Report /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/calculator" element={<CostCalculator />} />
        {/* "*" matches any other URL, so it must stay last */}
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
    </Suspense>
  )
}

export default AppRoutes
