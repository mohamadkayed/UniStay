import { useState } from 'react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Modal from '../../components/ui/Modal'
import { deleteListing } from '../../services/ownerService'
import { getErrorMessage } from '../../utils/getErrorMessage'

// The confirm window before deleting. listing is null while it is closed.
function DeleteListingModal({ listing, onClose, onDeleted }) {
  const [isDeleting, setIsDeleting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleClose = () => {
    setErrorMessage('')
    onClose()
  }

  const handleConfirm = async () => {
    setErrorMessage('')
    setIsDeleting(true)
    try {
      await deleteListing(listing._id)
      onDeleted(listing)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not delete this listing. Please try again.'))
    } finally {
      setIsDeleting(false)
    }
  }

  return (
    <Modal isOpen={Boolean(listing)} title="Delete this listing?" onClose={handleClose}>
      {errorMessage && <Alert type="error" className="mb-4">{errorMessage}</Alert>}
      <p className="text-sm text-neutral-600">
        <span className="font-semibold text-black">{listing?.title}</span> and its photos will be deleted for good. This cannot be undone.
      </p>
      <div className="mt-5 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={handleClose}>Keep it</Button>
        <Button isLoading={isDeleting} onClick={handleConfirm}>Yes, delete it</Button>
      </div>
    </Modal>
  )
}

export default DeleteListingModal
