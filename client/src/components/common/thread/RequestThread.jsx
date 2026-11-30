import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, RotateCw } from 'lucide-react'
import Alert from '../../ui/Alert'
import Badge from '../../ui/Badge'
import Button from '../../ui/Button'
import Loader from '../../ui/Loader'
import useFetch from '../../../hooks/useFetch'
import { getRequest } from '../../../services/requestService'
import { REQUEST_STATUSES } from '../../../utils/constants'
import { photoUrl } from '../../../utils/photoUrl'
import MessageForm from './MessageForm'
import ThreadMessages from './ThreadMessages'
import { t } from '../../../utils/i18n'

// One conversation about a dorm request, used by BOTH the student (/student/requests) and the owner (/owner/requests).
// Everything that is the same for both lives here: loading, the header, the messages, the message box.
// The parts that differ are given by the page as functions ("render props"), so this file knows nothing about roles:
//   renderDetails(request)           → the line under the dorm title (student: the owner; owner: the student, university, move-in)
//   renderAccepted(request)          → the bar shown once accepted (each side gets the other's phone)
//   renderActions(request, onUpdate) → the buttons under the thread (student: Cancel; owner: Accept / Reject)
// listPath is where the phone "back" link goes. onChange tells the list on the left to reload.
function RequestThread({ requestId, listPath, onChange, renderDetails, renderAccepted, renderActions }) {
  const { data: request, isLoading, error, refetch } = useFetch(() => getRequest(requestId), [requestId])
  // Messages sent now are kept here so they appear at once, before the next reload
  const [sentMessages, setSentMessages] = useState([])

  // Only on phones: the list and the thread are separate pages there
  const backLink = (
    <Link to={listPath} className="inline-flex items-center gap-2 rounded-lg text-sm font-semibold text-neutral-600 hover:text-black lg:hidden">
      <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />
     {t('All requests')}
    </Link>
  )

  if (isLoading && !request) return <div className="py-20"><Loader size={32} label={t('Loading the conversation')} /></div>

  if (error) {
    return (
      <div className="space-y-4">
        {backLink}
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </div>
    )
  }

  // After a reload the server's list already has the messages sent here, so they are not added twice
  const isOnServer = (sent) => request.messages.some((message) => message.createdAt === sent.createdAt && message.text === sent.text)
  const messages = [...request.messages, ...sentMessages.filter((sent) => !isOnServer(sent))]
  const status = REQUEST_STATUSES.find((item) => item.value === request.status)
  // A closed request cannot receive new messages
  const isClosed = request.status === 'rejected' || request.status === 'cancelled'

  // Something changed (status, new message): reload this thread and the list on the left
  const handleUpdate = () => {
    refetch()
    onChange()
  }

  const handleSent = (message) => {
    setSentMessages([...sentMessages, message])
    onChange()
  }

  return (
    <section aria-label={t('Conversation about {0}', [request.dorm.title])} className="min-w-0 space-y-4">
      {backLink}

      <div className="overflow-hidden rounded-xl border border-neutral-200 bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-4">
          <div className="flex min-w-0 items-center gap-3">
            <img src={photoUrl(request.dorm.photos?.[0]?.url)} alt="" className="h-12 w-12 shrink-0 rounded-lg object-cover" />
            <div className="min-w-0">
              <Link to={`/dorms/${request.dorm._id}`} className="block truncate rounded font-bold hover:underline">{request.dorm.title}</Link>
              {renderDetails(request)}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={status?.badge}>{status?.label || request.status}</Badge>
            <Button variant="secondary" onClick={handleUpdate} isLoading={isLoading}>
              {!isLoading && <RotateCw size={16} aria-hidden="true" />}
             {t('Refresh')}
            </Button>
          </div>
        </div>

        {request.status === 'accepted' && renderAccepted(request)}

        <ThreadMessages messages={messages} />

        {isClosed ? (
          <p className="border-t border-neutral-200 p-4 text-sm text-neutral-500">{t('This request is {0}, so no more messages can be sent.', [status?.label.toLowerCase()])}</p>
        ) : (
          <MessageForm requestId={requestId} onSent={handleSent} />
        )}
      </div>

      {renderActions(request, handleUpdate)}
    </section>
  )
}

export default RequestThread
