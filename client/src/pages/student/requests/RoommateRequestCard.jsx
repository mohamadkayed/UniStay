import { useState } from 'react'
import { Phone } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Badge from '../../../components/ui/Badge'
import Button from '../../../components/ui/Button'
import { cancelRoommateRequest, respondToRoommateRequest } from '../../../services/roommateService'
import { ROOMMATE_REQUEST_STATUSES } from '../../../utils/constants'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { formatShortDate } from '../../../utils/formatDate'
import { t } from '../../../utils/i18n'

function RoommateRequestCard({ request, isReceived }) {
  // The answer from the server replaces the request, because an accepted one also has the phone numbers
  const [currentRequest, setCurrentRequest] = useState(request)
  const [answeringWith, setAnsweringWith] = useState('')
  const [isCancelling, setIsCancelling] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const me = isReceived ? currentRequest.receiver : currentRequest.sender
  const otherStudent = isReceived ? currentRequest.sender : currentRequest.receiver
  const status = ROOMMATE_REQUEST_STATUSES.find((item) => item.value === currentRequest.status)

  const handleAnswer = async (answer) => {
    setErrorMessage('')
    setAnsweringWith(answer)
    try {
      setCurrentRequest(await respondToRoommateRequest(currentRequest._id, answer))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not send your answer. Please try again.')))
    } finally {
      setAnsweringWith('')
    }
  }

  // The sender takes a pending request back
  const handleCancel = async () => {
    setErrorMessage('')
    setIsCancelling(true)
    try {
      setCurrentRequest(await cancelRoommateRequest(currentRequest._id))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not cancel the request. Please try again.')))
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <li className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="font-bold">{otherStudent.fullName}</p>
          <p className="text-sm text-neutral-500">{formatShortDate(currentRequest.createdAt)}</p>
        </div>
        <Badge variant={status?.badge}>{status?.label || currentRequest.status}</Badge>
      </div>

      <p className="text-sm text-neutral-700">{currentRequest.message}</p>

      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      {isReceived && currentRequest.status === 'pending' && (
        <div className="flex gap-2">
          <Button isLoading={answeringWith === 'accepted'} disabled={Boolean(answeringWith)} onClick={() => handleAnswer('accepted')}>{t('Accept')}</Button>
          <Button variant="secondary" isLoading={answeringWith === 'declined'} disabled={Boolean(answeringWith)} onClick={() => handleAnswer('declined')}>{t('Decline')}</Button>
        </div>
      )}

      {!isReceived && currentRequest.status === 'pending' && (
        <Button variant="secondary" isLoading={isCancelling} disabled={isCancelling} onClick={handleCancel}>{t('Cancel request')}</Button>
      )}

      {currentRequest.status === 'accepted' && (
        <ul className="space-y-1 rounded-lg bg-neutral-50 p-3 text-sm">
          <li className="flex items-center gap-2">
            <Phone size={15} aria-hidden="true" />
            <span>{otherStudent.fullName}: <a href={`tel:${otherStudent.phone}`} className="rounded font-semibold hover:underline">{otherStudent.phone}</a></span>
          </li>
          <li className="flex items-center gap-2">
            <Phone size={15} aria-hidden="true" />
            <span>{t('You:')} <span className="font-semibold">{me.phone}</span></span>
          </li>
        </ul>
      )}
    </li>
  )
}

export default RoommateRequestCard
