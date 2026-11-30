import { Link } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import { REQUEST_STATUSES } from '../../../utils/constants'
import { timeAgo } from '../../../utils/timeAgo'
import { isWaitingForOwner } from './isWaitingForOwner'
import { t } from '../../../utils/i18n'

// One request in the owner's list: who asked, about which listing, the last message and the status
function OwnerRequestListItem({ request, ownerId, isOpen }) {
  const status = REQUEST_STATUSES.find((item) => item.value === request.status)
  const lastMessage = request.messages[request.messages.length - 1]
  const isNew = isWaitingForOwner(request, ownerId)
  const isMine = lastMessage?.sender._id === ownerId

  return (
    <li>
      <Link
        to={`/owner/requests/${request._id}`}
        aria-current={isOpen ? 'true' : undefined}
        className={`block rounded-xl border bg-white p-3 hover:bg-neutral-50 ${isOpen ? 'border-black ring-1 ring-black' : 'border-neutral-200'}`}
      >
        <div className="flex items-start justify-between gap-2">
          <p className="flex min-w-0 items-center gap-2">
            {/* The dot is only a picture; screen readers get the word "New" */}
            {isNew && <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-black" aria-hidden="true" />}
            <span className={`truncate text-sm ${isNew ? 'font-extrabold' : 'font-bold'}`}>{request.student.fullName || t('A student')}</span>
            {isNew && <span className="sr-only">{t('New message')}</span>}
          </p>
          <p className="shrink-0 text-xs text-neutral-500">{timeAgo(request.lastMessageAt || request.createdAt)}</p>
        </div>
        <p className="mt-0.5 truncate text-xs font-semibold text-neutral-500">{request.dorm.title}</p>
        {lastMessage && <p className={`mt-1 truncate text-sm ${isNew ? 'text-black' : 'text-neutral-600'}`}>{isMine ? t('You: ') : ''}{lastMessage.text}</p>}
        <div className="mt-1.5"><Badge variant={status?.badge}>{status?.label || request.status}</Badge></div>
      </Link>
    </li>
  )
}

export default OwnerRequestListItem
