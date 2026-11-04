import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import Loader from '../../../components/ui/Loader'
import Select from '../../../components/ui/Select'
import useFetch from '../../../hooks/useFetch'
import { getMyRequests } from '../../../services/requestService'
import { REQUEST_STATUSES } from '../../../utils/constants'
import RequestListItem from './RequestListItem'
import RequestThread from './RequestThread'

const ALL_STATUSES = 'all'

// Desktop: the list and the open conversation side by side.
// Phones: the same two parts, but only one shows, depending on whether the URL has a request id.
function DormRequests({ requestId }) {
  const { data: requests, isLoading, error, refetch } = useFetch(getMyRequests, [])
  const [statusFilter, setStatusFilter] = useState(ALL_STATUSES)

  // The old list stays on screen while it reloads after a new message
  if (isLoading && !requests) return <div className="py-32"><Loader size={36} label="Loading your requests" /></div>

  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
      </Alert>
    )
  }

  if (requests.length === 0) {
    return (
      <EmptyState title="No requests yet" message="When you contact an owner about a dorm, it will show up here.">
        <Link to="/search" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">Search dorms</Link>
      </EmptyState>
    )
  }

  const countByStatus = (status) => requests.filter((request) => request.status === status).length
  const filterOptions = [
    { value: ALL_STATUSES, label: `All (${requests.length})` },
    ...REQUEST_STATUSES.map((status) => ({ value: status.value, label: `${status.label} (${countByStatus(status.value)})` })),
  ]
  const shownRequests = statusFilter === ALL_STATUSES ? requests : requests.filter((request) => request.status === statusFilter)

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <section aria-label="Your requests" className={`min-w-0 space-y-3 ${requestId ? 'hidden lg:block' : ''}`}>
        <Select id="statusFilter" label="Filter by status" placeholder={null} options={filterOptions}
          value={statusFilter} onChange={(event) => setStatusFilter(event.target.value)} />
        {shownRequests.length === 0 ? (
          <EmptyState title="Nothing here" message="No requests have this status." />
        ) : (
          <ul className="space-y-3">
            {shownRequests.map((request) => (
              <RequestListItem key={request._id} request={request} isOpen={request._id === requestId} />
            ))}
          </ul>
        )}
      </section>

      {requestId ? (
        // A new key starts a fresh thread, so a typed message or a sent list never moves to another conversation
        <RequestThread key={requestId} requestId={requestId} onChange={refetch} />
      ) : (
        <div className="hidden lg:block">
          <EmptyState title="Choose a conversation" message="Select a request on the left to read its messages." />
        </div>
      )}
    </div>
  )
}

export default DormRequests
