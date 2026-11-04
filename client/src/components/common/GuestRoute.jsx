import { Navigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { DASHBOARD_PATHS } from '../../utils/constants'

// For /login and /register: a user who is already logged in goes to their dashboard
function GuestRoute({ children }) {
  const { user } = useAuth()

  if (user) return <Navigate to={DASHBOARD_PATHS[user.role]} replace />

  return children
}

export default GuestRoute
