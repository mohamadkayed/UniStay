import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getNotifications } from '../services/notificationService'
import useAuth from './useAuth'

// Keeps the number of unread notifications fresh in AuthContext, and returns it.
// Used by the navbar bell (public pages) and the sidebar (dashboards), so both always show the same number.
function useUnreadCount() {
  const { user, unreadCount, setUnreadCount } = useAuth()
  // useLocation tells us the current page, so we ask again on every page change (no websockets, no polling)
  const location = useLocation()

  useEffect(() => {
    if (!user) return
    getNotifications({ unreadOnly: true })
      .then((result) => setUnreadCount(result.unreadCount))
      // If it fails we keep the last count: a wrong badge is better than an error on every page
      .catch(() => {})
  }, [location.pathname, user, setUnreadCount])

  return unreadCount
}

export default useUnreadCount
