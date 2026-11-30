import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Pencil, Send } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import { submitListing } from '../../../services/ownerService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

// Only drafts and rejected listings are submitted. A pending one waits; an approved one is sent back by editing it.
const STATUS_MESSAGES = {
  pending: t('This listing is waiting for review. You will get a notification when the admin decides.'),
  approved: t('This listing is live. When you edit it, the changes go back to review by themselves.'),
}

// "Submit for review" (only when everything is done) and "Back to edit"
function SubmitPanel({ listing, isComplete, onSubmitted }) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  // If the server still finds something missing, it lists the items in "errors"
  const [missingItems, setMissingItems] = useState([])
  const canSubmit = listing.status === 'draft' || listing.status === 'rejected'

  const handleSubmit = async () => {
    setErrorMessage('')
    setMissingItems([])
    setIsSubmitting(true)
    try {
      await submitListing(listing._id)
      onSubmitted()
    } catch (error) {
      setMissingItems(Object.values(error.response?.data?.errors || {}))
      setErrorMessage(getErrorMessage(error, t('Could not submit the listing. Please try again.')))
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="space-y-3">
      {errorMessage && (
        <Alert type="error">
          <p>{errorMessage}</p>
          {missingItems.length > 0 && <ul className="mt-2 list-disc ps-5">{missingItems.map((item) => <li key={item}>{item}</li>)}</ul>}
        </Alert>
      )}

      {canSubmit ? (
        <>
          <Button className="w-full" onClick={handleSubmit} isLoading={isSubmitting} disabled={!isComplete}>
            {!isSubmitting && <Send size={16} aria-hidden="true" className="rtl:-scale-x-100" />}{t('Submit for review')}
          </Button>
          {!isComplete && <p className="text-center text-sm text-neutral-500">{t('Finish the missing items above to submit.')}</p>}
        </>
      ) : (
        <Alert type="info">{STATUS_MESSAGES[listing.status] || t('This listing is {0}.', [t(listing.status)])}</Alert>
      )}

      {listing.status !== 'pending' && (
        <Link to={`/owner/listings/${listing._id}/edit`} className="flex w-full items-center justify-center gap-2 rounded-lg border border-neutral-300 bg-white px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-black">
          <Pencil size={16} aria-hidden="true" />{t('Back to edit')}
        </Link>
      )}
    </div>
  )
}

export default SubmitPanel
