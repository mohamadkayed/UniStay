import { Bell, CalendarClock, CircleCheck, CircleX, House, Inbox, MessageSquare, Star, TrendingDown, Users } from 'lucide-react'
import { NOTIFICATION_TYPES } from '../../utils/constants'
import { timeAgo } from '../../utils/timeAgo'
import { t } from '../../utils/i18n'

const typeIcons = {
  [NOTIFICATION_TYPES.INQUIRY_REPLY]: MessageSquare,
  [NOTIFICATION_TYPES.NEW_INQUIRY]: Inbox,
  [NOTIFICATION_TYPES.LISTING_APPROVED]: CircleCheck,
  [NOTIFICATION_TYPES.LISTING_REJECTED]: CircleX,
  [NOTIFICATION_TYPES.AVAILABILITY_REMINDER]: CalendarClock,
  [NOTIFICATION_TYPES.PRICE_DROP]: TrendingDown,
  [NOTIFICATION_TYPES.DORM_AVAILABLE]: House,
  [NOTIFICATION_TYPES.ROOMMATE_REQUEST]: Users,
  [NOTIFICATION_TYPES.REVIEW_REPLY]: Star,
}

// One notification. The whole row is a button: clicking it marks it read and opens its link.
function NotificationItem({ notification, isRead, onOpen }) {
  // A type we don't know yet still shows, with a bell icon
  const Icon = typeIcons[notification.type] || Bell

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(notification)}
        className={`flex w-full items-start gap-4 rounded-xl border p-4 text-start transition-colors sm:p-5 ${
          isRead ? 'border-neutral-200 bg-white hover:bg-neutral-50' : 'border-neutral-300 bg-neutral-100 hover:bg-neutral-200/70'
        }`}
      >
        <span className={[
          'flex',              // Flexbox layout
          'h-11',              // Height: 2.75rem
          'w-11',              // Width: 2.75rem
          'shrink-0',          // Never shrink
          'items-center',      // Center the children vertically
          'justify-center',    // Center the children horizontally
          'rounded-lg',        // Rounded corners
          'bg-white',          // White background
          'ring-1',            // 1px ring around it
          'ring-neutral-200',  // Very light gray ring
        ].join(' ')}>
          <Icon size={20} aria-hidden="true" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-3">
            <span className={`${isRead ? 'font-medium' : 'font-bold'}`}>{notification.title}</span>
            <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-neutral-500">
              {timeAgo(notification.createdAt)}
              {!isRead && <span className="h-2.5 w-2.5 rounded-full bg-black" aria-hidden="true" />}
            </span>
          </span>
          <span className="mt-1 block text-sm text-neutral-600">{notification.message}</span>
          {!isRead && <span className="sr-only">{t('(unread)')}</span>}
        </span>
      </button>
    </li>
  )
}

export default NotificationItem
