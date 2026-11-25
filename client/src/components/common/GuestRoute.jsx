import { Navigate, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { getReturnPath } from '../../utils/getReturnPath'

// For /login and /register: a user who is already logged in goes to their dashboard,
// or back to the page that sent them to log in. This also runs right after a successful login.
function GuestRoute({ children }) {
  const { user } = useAuth()
  const location = useLocation()

  if (user) return <Navigate to={getReturnPath(location.state, user.role)} replace />

  return children
}

export default GuestRoute
