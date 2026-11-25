import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import Textarea from '../../../components/ui/Textarea'
import { setListingVisibility } from '../../../services/adminService'
import { getErrorMessage } from '../../../utils/getErrorMessage'

const REASON_MIN = 5 // the same limits as the server (admin.rules.js)
const REASON_MAX = 500

// Hide a listing from search (a reason is required: the owner reads it), or show a hidden one again.
// onDone(successMessage) after the server saved it.
function VisibilityModal({ listing, onClose, onDone }) {
  const isHiding = !listing.isHidden
  const [reason, setReason] = useState('')
  const [reasonError, setReasonError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    const trimmed = reason.trim()
    if (isHiding && trimmed.length < REASON_MIN) {
      setReasonError(`Write a reason (at least ${REASON_MIN} characters)`)
      return
    }
    setReasonError('')

    setIsLoading(true)
    try {
      await setListingVisibility(listing._id, isHiding, isHiding ? trimmed : undefined)
      onDone(isHiding ? `"${listing.title}" is hidden from search.` : `"${listing.title}" is visible again.`)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not save the change. Please try again.'))
      setIsLoading(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={isHiding ? `Hide "${listing.title}"?` : `Show "${listing.title}" again?`}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}
        <p className="text-sm text-neutral-600">
          {isHiding
            ? 'Students will not find it in the search, even after the owner confirms. The owner is told your reason.'
            : `It comes back to the search. (If it is older than the freshness limit, it still waits for the owner to confirm.)`}
        </p>
        {!isHiding && listing.hiddenReason && <p className="rounded-lg bg-neutral-50 p-3 text-sm">Hidden because: {listing.hiddenReason}</p>}
        {isHiding && (
          <Textarea id="hideReason" label="Reason" rows={3} maxLength={REASON_MAX} value={reason}
            onChange={(event) => setReason(event.target.value)} error={reasonError}
            hint="e.g. Students reported the photos are not of this building." />
        )}
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>
            {isLoading ? 'Saving...' : isHiding ? 'Hide listing' : 'Show listing'}
          </Button>
        </div>
      </form>
    </Modal>
  )
}

export default VisibilityModal
