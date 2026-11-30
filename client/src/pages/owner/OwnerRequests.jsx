import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import PhoneBar from '../../components/common/thread/PhoneBar'
import RequestThread from '../../components/common/thread/RequestThread'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import Select from '../../components/ui/Select'
import Tabs from '../../components/ui/Tabs'
import useAuth from '../../hooks/useAuth'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getOwnerRequests } from '../../services/ownerService'
import { REQUEST_STATUSES } from '../../utils/constants'
import AnswerRequest from './requests/AnswerRequest'
import OwnerRequestListItem from './requests/OwnerRequestListItem'
import StudentSummary from './requests/StudentSummary'
import { t } from '../../utils/i18n'

const ALL = 'all'

// /owner/requests/:requestId?  Desktop: the list and the open conversation side by side.
// Phones: only one shows, depending on whether the URL has a request id (the same layout as the student's inbox).
function OwnerRequests() {
  const { requestId } = useParams()
  const { user } = useAuth()
  const [statusFilter, setStatusFilter] = useState(ALL)
  const [listingFilter, setListingFilter] = useState(ALL)
  const [page, setPage] = useState(1)
  // The server filters and sends one page (10). counts and listings cover all my requests, for the tabs and the filter.
  const { data, isLoading, error, refetch } = useFetch(
    () => getOwnerRequests({ status: statusFilter === ALL ? undefined : statusFilter, listingId: listingFilter === ALL ? undefined : listingFilter, page }),
    [statusFilter, listingFilter, page],
  )

  if (isLoading && !data) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading your inquiries')} /></div></DashboardLayout>
  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error"><p>{error}</p><Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button></Alert>
      </DashboardLayout>
    )
  }

  const { requests, counts, listings, pages } = data
  const tabs = [
    { value: ALL, label: t('All'), count: counts.all },
    ...REQUEST_STATUSES.map((status) => ({ value: status.value, label: status.label, count: counts[status.value] })),
  ]
  // A new filter starts at page 1
  const changeStatus = (value) => { setStatusFilter(value); setPage(1) }
  const changeListing = (event) => { setListingFilter(event.target.value); setPage(1) }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className={`space-y-4 ${requestId ? 'hidden lg:block' : ''}`}>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Inquiries')}</h1>
            <p className="mt-2 text-neutral-600">{counts.pending > 0 ? t('{0} waiting for your answer.', [counts.pending]) : t('Questions from students about your listings.')}</p>
          </div>
          <Tabs label={t('Request status')} tabs={tabs} activeTab={statusFilter} onChange={changeStatus} />
        </div>

        {counts.all === 0 && listingFilter === ALL ? (
          <EmptyState title={t('No inquiries yet')} message={t('When a student asks about one of your listings, it will show up here.')} />
        ) : (
          <div className="grid items-start gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
            <section aria-label={t('Inquiries')} className={`min-w-0 space-y-3 ${requestId ? 'hidden lg:block' : ''}`}>
              <Select id="listingFilter" label={t('Listing')} placeholder={null}
                options={[{ value: ALL, label: t('All listings') }, ...listings.map((listing) => ({ value: listing._id, label: listing.title }))]}
                value={listingFilter} onChange={changeListing} />
              {requests.length === 0 ? (
                <EmptyState title={t('Nothing here')} message={t('No inquiries match these filters.')} />
              ) : (
                <ul className="space-y-3">
                  {requests.map((request) => <OwnerRequestListItem key={request._id} request={request} ownerId={user._id} isOpen={request._id === requestId} />)}
                </ul>
              )}
              <Pagination currentPage={page} totalPages={pages} onPageChange={setPage} />
            </section>

            {requestId ? (
              // The owner's parts of the shared thread: the student summary, the student's phone, and Accept / Reject
              <RequestThread
                key={requestId}
                requestId={requestId}
                listPath="/owner/requests"
                onChange={refetch}
                renderDetails={(request) => <StudentSummary student={request.student} moveInDate={request.moveInDate} />}
                renderAccepted={(request) => <PhoneBar label={t('{0}\'s phone', [request.student.fullName])} phone={request.student.phone} />}
                renderActions={(request, onUpdate) => request.status === 'pending' && <AnswerRequest request={request} onAnswered={onUpdate} />}
              />
            ) : (
              <div className="hidden lg:block">
                <EmptyState title={t('Choose a conversation')} message={t('Select an inquiry on the left to read it and answer.')} />
              </div>
            )}
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default OwnerRequests
