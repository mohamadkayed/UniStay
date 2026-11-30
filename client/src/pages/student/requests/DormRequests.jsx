import { useState } from 'react'
import { Link } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import PhoneBar from '../../../components/common/thread/PhoneBar'
import RequestThread from '../../../components/common/thread/RequestThread'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import EmptyState from '../../../components/ui/EmptyState'
import Loader from '../../../components/ui/Loader'
import Pagination from '../../../components/ui/Pagination'
import Select from '../../../components/ui/Select'
import useFetch from '../../../hooks/useFetch'
import { getMyRequests } from '../../../services/requestService'
import { REQUEST_STATUSES } from '../../../utils/constants'
import CancelRequest from './CancelRequest'
import RequestListItem from './RequestListItem'
import { t } from '../../../utils/i18n'

const ALL_STATUSES = 'all' // the filter value that means "no filter"

// Desktop: the list and the open conversation side by side.
// Phones: the same two parts, but only one shows, depending on whether the URL has a request id.
function DormRequests({ requestId }) {
  const [statusFilter, setStatusFilter] = useState(ALL_STATUSES)
  const [page, setPage] = useState(1)
  // One page (10) from the server; counts (for the filter) cover all my requests
  const { data, isLoading, error, refetch } = useFetch(
    () => getMyRequests({ status: statusFilter === ALL_STATUSES ? undefined : statusFilter, page }),
    [statusFilter, page],
  )

  // The old list stays on screen while it reloads after a new message
  if (isLoading && !data) return <div className="py-32"><Loader size={36} label={t('Loading your requests')} /></div>

  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  }

  const { requests, counts, pages } = data
  if (counts.all === 0) {
    return (
      <EmptyState title={t('No requests yet')} message={t('When you contact an owner about a dorm, it will show up here.')}>
        <Link to="/search" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Search dorms')}</Link>
      </EmptyState>
    )
  }

  // Options of the filter, each with its count from the server, e.g. "Pending (2)"
  const filterOptions = [
    { value: ALL_STATUSES, label: t('All ({0})', [counts.all]) },
    ...REQUEST_STATUSES.map((status) => ({ value: status.value, label: `${status.label} (${counts[status.value]})` })),
  ]
  const shownRequests = requests

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      <section aria-label={t('Your requests')} className={`min-w-0 space-y-3 ${requestId ? 'hidden lg:block' : ''}`}>
        <Select id="statusFilter" label={t('Filter by status')} placeholder={null} options={filterOptions}
          value={statusFilter} onChange={(event) => { setStatusFilter(event.target.value); setPage(1) }} />
        {shownRequests.length === 0 ? (
          <EmptyState title={t('Nothing here')} message={t('No requests have this status.')} />
        ) : (
          <ul className="space-y-3">
            {shownRequests.map((request) => (
              <RequestListItem key={request._id} request={request} isOpen={request._id === requestId} />
            ))}
          </ul>
        )}
        <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
      </section>

      {requestId ? (
        // A new key starts a fresh thread, so a typed message or a sent list never moves to another conversation
        // The student's parts of the shared thread: who the owner is, their phone + review link, and Cancel
        <RequestThread
          key={requestId}
          requestId={requestId}
          listPath="/student/requests"
          onChange={refetch}
          renderDetails={(request) => <p className="text-sm text-neutral-500">{request.dorm.owner.fullName}</p>}
          renderAccepted={(request) => (
            <PhoneBar label={t('Owner\'s phone')} phone={request.dorm.owner.phone}>
              <Link to={`/dorms/${request.dorm._id}/review`} className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Write a review')}</Link>
            </PhoneBar>
          )}
          renderActions={(request, onUpdate) => request.status === 'pending' && (
            <CancelRequest requestId={request._id} dormTitle={request.dorm.title} onCancelled={onUpdate} />
          )}
        />
      ) : (
        <div className="hidden lg:block">
          <EmptyState title={t('Choose a conversation')} message={t('Select a request on the left to read its messages.')} />
        </div>
      )}
    </div>
  )
}

export default DormRequests
