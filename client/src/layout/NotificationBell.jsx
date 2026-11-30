import { Link } from 'react-router-dom'
import { Bell } from 'lucide-react'
import useUnreadCount from '../hooks/useUnreadCount'
import { t } from '../utils/i18n'

// Bell with the number of unread notifications. Only shown to logged-in users.
function NotificationBell() {
  // The hook asks the server for the count on every page change and keeps it in AuthContext
  const unreadCount = useUnreadCount()

  // Show "9+" so the badge stays small
  const badgeText = unreadCount > 9 ? '9+' : unreadCount
  const label = unreadCount > 0 ? t('Notifications, {0} unread', [unreadCount]) : t('Notifications')

  return (
    <Link to="/notifications" aria-label={label} className="relative rounded-lg p-2 text-neutral-900 hover:bg-neutral-100">
      <Bell size={22} aria-hidden="true" />
      {unreadCount > 0 && (
        <span className={[
          'absolute',        // Place it freely inside its parent
          '-end-0.5',      // Move outwards from the right: 0.125rem
          '-top-0.5',        // Move outwards from the top: 0.125rem
          'flex',            // Flexbox layout
          'h-5',             // Height: 1.25rem
          'min-w-5',         // At least 1.25rem wide
          'items-center',    // Center the children vertically
          'justify-center',  // Center the children horizontally
          'rounded-full',    // Fully round, like a circle or pill
          'bg-black',        // Black background
          'px-1',            // Space inside, left and right: 0.25rem
          'text-[11px]',     // Tiny text, 11px
          'font-bold',       // Bold text
          'text-white',      // White text
          'ring-2',          // 2px ring around it
          'ring-white',      // White ring
        ].join(' ')} aria-hidden="true">
          {badgeText}
        </span>
      )}
    </Link>
  )
}

export default NotificationBell
