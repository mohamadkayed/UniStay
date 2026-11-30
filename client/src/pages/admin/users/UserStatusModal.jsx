import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { setUserStatus } from '../../../services/adminService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

const REASON_MIN = 5 // the same limits as the server (admin.rules.js)
const REASON_MAX = 500

// Asks "are you sure?" before suspending or reactivating. Suspending needs a reason: the user is told it,
// and it stays in the activity log. onDone(result) gets the server's answer { user, changedListings }.
function UserStatusModal({ user, isOpen, onClose, onDone }) {
  const isSuspending = user.status !== 'suspended'
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    const trimmed = reason.trim()
    if (isSuspending && trimmed.length < REASON_MIN) {
      setReasonError(t('Write a reason (at least {0} characters)', [REASON_MIN]))
      return
    }
    setReasonError('')

    setIsLoading(true)
    try {
      const result = await setUserStatus(user._id, isSuspending ? 'suspended' : 'active', isSuspending ? trimmed : undefined)
      setReason('')
      onDone(result)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not change the status. Please try again.')))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Modal isOpen={isOpen} onClose={onClose} title={isSuspending ? t('Suspend {0}?', [user.fullName]) : t('Reactivate {0}?', [user.fullName])}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}
        <p className="text-sm text-neutral-600">
          {isSuspending
            ? t('They will be logged out and cannot log in until you reactivate the account. They get an email with your reason.')
            : t('They can log in again right away and get an email saying so.')}
          {user.role === 'owner' && (isSuspending
            ? t(' Their approved listings are hidden from students until then.')
            : t(' Their listings that were hidden because of the suspension come back.'))}
        </p>

        {isSuspending && (
          <div>
            <label htmlFor="suspendReason" className="mb-1.5 block text-sm font-medium">{t('Reason')}</label>
            <textarea
              id="suspendReason"
              rows={3}
              maxLength={REASON_MAX}
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              placeholder={t('e.g. Sent the same spam message to many owners.')}
              aria-invalid={reasonError ? 'true' : 'false'}
              className={`w-full rounded-lg border px-3 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black ${reasonError ? 'border-red-500' : 'border-neutral-300'}`}
            />
            {reasonError && <p className="mt-1.5 text-sm text-red-600">{reasonError}</p>}
          </div>
        )}

        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>{t('Cancel')}</Button>
          <Button type="submit" isLoading={isLoading}>
            {isLoading ? t('Saving...') : isSuspending ? t('Suspend account') : t('Reactivate account')}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default UserStatusModal
