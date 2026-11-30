import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { reviewVerification } from '../../../services/adminService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

const NOTE_MIN = 5 // the same limits as the server (admin.rules.js)
const NOTE_MAX = 500

// Verify or reject one owner. decision: 'approved' or 'rejected'.
// A rejection needs a note, because the owner reads it to know what to send next time.
function VerificationDecisionModal({ request, decision, onClose, onDone }) {
  const isRejecting = decision === 'rejected'
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const ownerName = request.owner.fullName

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    const trimmed = note.trim()
    if (isRejecting && trimmed.length < NOTE_MIN) {
      setNoteError(t('Tell the owner why (at least {0} characters)', [NOTE_MIN]))
      return
    }
    setNoteError('')

    setIsLoading(true)
    try {
      await reviewVerification(request.owner._id, decision, trimmed)
      onDone(isRejecting ? t('{0}\'s document was rejected. They were told why.', [ownerName]) : t('{0} is now a verified owner.', [ownerName]))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not save the decision. Please try again.')))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={isRejecting ? t('Reject {0}?', [ownerName]) : t('Verify {0}?', [ownerName])}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}
        <p className="text-sm text-neutral-600">
          {isRejecting
            ? t('The owner is told your note and can upload a new document.')
            : t('The owner gets the "Verified owner" badge on all their listings and a notification.')}
        </p>

        <div>
          <label htmlFor="verificationNote" className="mb-1.5 block text-sm font-medium">
            {isRejecting ? t('Note for the owner') : t('Note (optional, only admins see it)')}
          </label>
          <textarea
            id="verificationNote"
            rows={3}
            maxLength={NOTE_MAX}
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={isRejecting ? t('e.g. The name on the deed is not yours. Please send a lease in your name.') : ''}
            aria-invalid={noteError ? 'true' : 'false'}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black ${noteError ? 'border-red-500' : 'border-neutral-300'}`}
          />
          {noteError && <p className="mt-1.5 text-sm text-red-600">{noteError}</p>}
        </div>

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>{t('Cancel')}</Button>
          <Button type="submit" isLoading={isLoading}>
            {isLoading ? t('Saving...') : isRejecting ? t('Reject document') : t('Verify owner')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default VerificationDecisionModal
