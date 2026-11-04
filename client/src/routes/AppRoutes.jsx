import { Routes, Route } from 'react-router-dom'
import GuestRoute from '../components/common/GuestRoute'
import ProtectedRoute from '../components/common/ProtectedRoute'
import MainLayout from '../layout/MainLayout'
import Landing from '../pages/landing/Landing'
import ForgotPassword from '../pages/auth/ForgotPassword'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import ResetPassword from '../pages/auth/ResetPassword'
import VerifyEmail from '../pages/auth/VerifyEmail'
import CostCalculator from '../pages/calculator/CostCalculator'
import CommuteComparison from '../pages/dorms/CommuteComparison'
import CompareDorms from '../pages/dorms/CompareDorms'
import DormDetails from '../pages/dorms/DormDetails'
import SearchDorms from '../pages/dorms/SearchDorms'
import WriteReview from '../pages/dorms/WriteReview'
import Notifications from '../pages/notifications/Notifications'
import Report from '../pages/reports/Report'
import MyRequests from '../pages/student/MyRequests'
import RoommateMatching from '../pages/roommates/RoommateMatching'
import RoommateProfile from '../pages/roommates/RoommateProfile'
import Profile from '../pages/student/Profile'
import Recommendations from '../pages/student/Recommendations'
import SavedDorms from '../pages/student/SavedDorms'
import StudentDashboard from '../pages/student/StudentDashboard'
import DashboardPlaceholder from '../pages/dashboard/DashboardPlaceholder'
import NotFoundPage from '../pages/notFound/NotFoundPage'
import { ROLES } from '../utils/constants'

function AppRoutes() {
  return (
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
        element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><DashboardPlaceholder title="Owner dashboard" /></ProtectedRoute>}
      />
      <Route
        path="/admin"
        element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><DashboardPlaceholder title="Admin dashboard" /></ProtectedRoute>}
      />

      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/search" element={<SearchDorms />} />
        <Route path="/dorms/:id" element={<DormDetails />} />
        <Route path="/dorms/:id/review" element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><WriteReview /></ProtectedRoute>} />
        <Route path="/report/:type/:id" element={<ProtectedRoute><Report /></ProtectedRoute>} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/calculator" element={<CostCalculator />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
