import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, RotateCw } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import Loader from '../../../components/ui/Loader'
import useFetch from '../../../hooks/useFetch'
import { getRequest } from '../../../services/requestService'
import { REQUEST_STATUSES } from '../../../utils/constants'
import dormPlaceholder from '../../../assets/images/placeholders/dorm-placeholder.jpg'
import AcceptedInfo from './AcceptedInfo'
import CancelRequest from './CancelRequest'
import MessageForm from './MessageForm'
import ThreadMessages from './ThreadMessages'

// onChange tells the list on the left that something changed (a new message, a cancel), so it reloads
function RequestThread({ requestId, onChange }) {
  const { data: request, isLoading, error, refetch } = useFetch(() => getRequest(requestId), [requestId])
  const [sentMessages, setSentMessages] = useState([])
  const [isCancelled, setIsCancelled] = useState(false)

  const backLink = (
    <Link to="/student/requests" className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-neutral-600 hover:text-black lg:hidden">
      <ArrowLeft size={16} aria-hidden="true" />
      All requests
    </Link>
  )

  if (isLoading && !request) return <div className="py-20"><Loader size={32} label="Loading the conversation" /></div>

  if (error) {
    return (
      <div className="space-y-4">
        {backLink}
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
        </Alert>
      </div>
    )
  }

  // After Refresh the server's list already has the messages sent here, so they are not added twice
  const isOnServer = (sent) => request.messages.some((message) => message.createdAt === sent.createdAt && message.text === sent.text)
  const messages = [...request.messages, ...sentMessages.filter((sent) => !isOnServer(sent))]

  const statusValue = isCancelled ? 'cancelled' : request.status
  const status = REQUEST_STATUSES.find((item) => item.value === statusValue)
  const isClosed = statusValue === 'rejected' || statusValue === 'cancelled'

  // The list on the left shows the last message and the status, so it reloads too
  const handleRefresh = () => {
    refetch()
    onChange()
  }

  const handleSent = (message) => {
    setSentMessages([...sentMessages, message])
    onChange()
  }

  const handleCancelled = () => {
    setIsCancelled(true)
    onChange()
  }

  return (
    <section aria-label={`Conversation about ${request.dorm.title}`} className="min-w-0 space-y-4">
      {backLink}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src={request.dorm.photos?.[0]?.url || dormPlaceholder} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0">
              <Link to={`/dorms/${request.dorm._id}`} className="block truncate rounded font-bold hover:underline">{request.dorm.title}</Link>
              <p className="text-sm text-neutral-500">{request.dorm.owner.fullName}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={status?.badge}>{status?.label || statusValue}</Badge>
            <Button variant="secondary" onClick={handleRefresh} isLoading={isLoading}>
              {!isLoading && <RotateCw size={16} aria-hidden="true" />}
              Refresh
            </Button>
          </div>
        </div>

        {statusValue === 'accepted' && <AcceptedInfo dorm={request.dorm} />}

        <ThreadMessages messages={messages} />

        {isClosed ? (
          <p className="border-t border-neutral-200 p-4 text-sm text-neutral-500">This request is {status?.label.toLowerCase()}, so you can&apos;t send more messages.</p>
        ) : (
          <MessageForm requestId={requestId} onSent={handleSent} />
        )}
      </div>

      {statusValue === 'pending' && <CancelRequest requestId={requestId} dormTitle={request.dorm.title} onCancelled={handleCancelled} />}
    </section>
  )
}

export default RequestThread
