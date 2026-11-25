import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

// Shows the page only to logged-in users (and only to the given roles, if any)
function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth()
  const location = useLocation()

  // "from" tells the login page where to come back to after logging in
  if (!user) return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />

  return children
}

export default ProtectedRoute
