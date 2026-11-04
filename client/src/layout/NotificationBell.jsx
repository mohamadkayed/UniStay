import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { getNotifications } from '../services/notificationService'

// Bell with the number of unread notifications. Only shown to logged-in users.
function NotificationBell() {
  const { user, unreadCount, setUnreadCount } = useAuth()
  // useLocation tells us the current page, so we can ask for the count again on every page change
  const location = useLocation()

  // Ask the server for the count when the page loads and on every route change (no websockets, no polling)
  useEffect(() => {
    if (!user) return
    getNotifications({ unreadOnly: true })
      .then((result) => setUnreadCount(result.unreadCount))
      // If it fails we keep the last count: a wrong badge is better than an error on every page
      .catch(() => {})
  }, [location.pathname, user, setUnreadCount])

  const badgeText = unreadCount > 9 ? '9+' : unreadCount
  const label = unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'

  return (
    <Link to="/notifications" aria-label={label} className="relative rounded-lg p-2 text-neutral-900 hover:bg-neutral-100">
      <Bell size={22} aria-hidden="true" />
      {unreadCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[11px] font-bold text-white ring-2 ring-white" aria-hidden="true">
          {badgeText}
        </span>
      )}
    </Link>
  )
}

export default NotificationBell
