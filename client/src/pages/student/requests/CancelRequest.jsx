import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import { cancelRequest } from '../../../services/requestService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

// The Cancel button and its confirm window. Only shown while the request is pending.
function CancelRequest({ requestId, dormTitle, onCancelled }) {
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [isCancelling, setIsCancelling] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleClose = () => {
    setIsModalOpen(false)
    setErrorMessage('')
  }

  const handleConfirm = async () => {
    setErrorMessage('')
    setIsCancelling(true)
    try {
      await cancelRequest(requestId)
      setIsModalOpen(false)
      onCancelled()
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not cancel this request. Please try again.')))
    } finally {
      setIsCancelling(false)
    }
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setIsModalOpen(true)}>{t('Cancel request')}</Button>

      <Modal isOpen={isModalOpen} title={t('Cancel this request?')} onClose={handleClose}>
        {errorMessage && <Alert type="error" className="mb-4">{errorMessage}</Alert>}
        <p className="text-sm text-neutral-600">{t('Your request for {0} will be cancelled. You can send a new request later.', [dormTitle])}</p>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={handleClose}>{t('Keep request')}</Button>
          <Button isLoading={isCancelling} onClick={handleConfirm}>{t('Yes, cancel it')}</Button>
        </div>
      </Modal>
    </>
  )
}

export default CancelRequest
