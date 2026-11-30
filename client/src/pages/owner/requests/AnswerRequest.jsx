import { useState } from 'react'
import { Check, X } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import Textarea from '../../../components/ui/Textarea'
import { answerRequest } from '../../../services/ownerService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

const MAX_NOTE = 500 // the same as the server rule

// Accept / Reject a pending request. Each opens a window with an optional note, which becomes a message.
function AnswerRequest({ request, onAnswered }) {
  const [answer, setAnswer] = useState(null) // 'accepted' or 'rejected' while the window is open
  const [note, setNote] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const firstName = request.student.fullName?.split(' ')[0] || t('the student')
  const isAccept = answer === 'accepted'

  const open = (value) => {
    setAnswer(value)
    setNote('')
    setErrorMessage('')
  }

  const handleConfirm = async () => {
    setErrorMessage('')
    setIsSending(true)
    try {
      await answerRequest(request._id, answer, note.trim() || undefined)
      setAnswer(null)
      onAnswered()
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not send your answer. Please try again.')))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <>
      <div className="flex flex-wrap gap-2">
        <Button onClick={() => open('accepted')}><Check size={16} aria-hidden="true" />{t('Accept')}</Button>
        <Button variant="secondary" onClick={() => open('rejected')}><X size={16} aria-hidden="true" />{t('Reject')}</Button>
      </div>

      <Modal isOpen={Boolean(answer)} title={isAccept ? t('Accept {0}\'s request?', [firstName]) : t('Reject {0}\'s request?', [firstName])} onClose={() => setAnswer(null)}>
        {errorMessage && <Alert type="error" className="mb-4">{errorMessage}</Alert>}
        <p className="mb-4 text-sm text-neutral-600">
          {isAccept
            ? t('{0} will see your phone number, and you will see theirs. They can also review {1} later.', [firstName, request.dorm.title])
            : t('The conversation will be closed. The student can look for other places.')}
        </p>
        <Textarea id="answerNote" label={t('Note (optional)')} rows={3} maxLength={MAX_NOTE} value={note}
          onChange={(event) => setNote(event.target.value)}
          placeholder={isAccept ? t('e.g. Come visit on Monday at 5 PM.') : t('e.g. Sorry, the room was just taken.')}
          hint={t('Sent to the student as a message.')} />
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={() => setAnswer(null)}>{t('Cancel')}</Button>
          <Button onClick={handleConfirm} isLoading={isSending}>{isAccept ? t('Yes, accept') : t('Yes, reject')}</Button>
        </div>
      </Modal>
    </>
  )
}

export default AnswerRequest
