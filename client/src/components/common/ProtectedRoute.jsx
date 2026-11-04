import { Navigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

// Shows the page only to logged-in users (and only to the given roles, if any)
function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />

  return children
}

export default ProtectedRoute
