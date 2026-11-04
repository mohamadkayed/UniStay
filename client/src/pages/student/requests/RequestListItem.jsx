import { Link } from 'react-router-dom'
import Badge from '../../../components/ui/Badge'
import useAuth from '../../../hooks/useAuth'
import { REQUEST_STATUSES } from '../../../utils/constants'
import { timeAgo } from '../../../utils/timeAgo'
import dormPlaceholder from '../../../assets/images/placeholders/dorm-placeholder.jpg'

function RequestListItem({ request, isOpen }) {
  const { user } = useAuth()
  const status = REQUEST_STATUSES.find((item) => item.value === request.status)
  const lastMessage = request.messages[request.messages.length - 1]
  const isMine = lastMessage?.sender._id === user._id

  return (
    <li>
      <Link
        to={`/student/requests/${request._id}`}
        aria-current={isOpen ? 'true' : undefined}
        className={`flex gap-3 rounded-xl border bg-white p-3 hover:bg-neutral-50 ${isOpen ? 'border-black ring-1 ring-black' : 'border-neutral-200'}`}
      >
        <img src={request.dorm.photos?.[0]?.url || dormPlaceholder} alt="" className="h-16 w-16 shrink-0 rounded-lg object-cover" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-2">
            <p className="truncate text-sm font-bold">{request.dorm.title}</p>
            <p className="shrink-0 text-xs text-neutral-500">{timeAgo(request.lastMessageAt)}</p>
          </div>
          {lastMessage && <p className="mt-0.5 truncate text-sm text-neutral-600">{isMine ? 'You: ' : ''}{lastMessage.text}</p>}
          <div className="mt-1.5"><Badge variant={status?.badge}>{status?.label || request.status}</Badge></div>
        </div>
      </Link>
    </li>
  )
}

export default RequestListItem
