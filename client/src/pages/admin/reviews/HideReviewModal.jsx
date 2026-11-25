import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Modal from '../../../components/ui/Modal'
import Select from '../../../components/ui/Select'
import Textarea from '../../../components/ui/Textarea'
import { setReviewVisibility } from '../../../services/adminService'
import { REVIEW_HIDE_REASONS } from '../../../utils/constants'
import { getErrorMessage } from '../../../utils/getErrorMessage'

const DETAILS_MIN = 5 // "Other" needs words; the server wants a reason of 5 to 500 characters
const DETAILS_MAX = 400

// Hides one review. The reason is the chosen label plus the admin's own words, e.g.
// "Personal information — it shares the owner's phone number". The student reads it in a notification.
function HideReviewModal({ review, onClose, onDone }) {
  const [reasonValue, setReasonValue] = useState('')
  const [details, setDetails] = useState('')
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    const chosen = REVIEW_HIDE_REASONS.find((item) => item.value === reasonValue)
    const trimmed = details.trim()
    const newErrors = {}
    if (!chosen) newErrors.reason = 'Choose a reason'
    if (reasonValue === 'other' && trimmed.length < DETAILS_MIN) newErrors.details = `Say why (at least ${DETAILS_MIN} characters)`
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    try {
      const reason = trimmed ? `${chosen.label} — ${trimmed}` : chosen.label
      await setReviewVisibility(review._id, true, reason)
      onDone(`${review.student.fullName}'s review is hidden. The rating of "${review.listing.title}" was updated.`)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not hide the review. Please try again.'))
      setIsLoading(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title="Hide this review?">
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}
        <p className="text-sm text-neutral-600">
          Nobody will see it, and it stops counting in the dorm&apos;s rating. {review.student.fullName} is told your reason. You can restore it later.
        </p>
        <Select id="hideReviewReason" label="Reason" placeholder="Choose a reason" options={REVIEW_HIDE_REASONS}
          value={reasonValue} onChange={(event) => setReasonValue(event.target.value)} error={errors.reason} />
        <Textarea id="hideReviewDetails" label={reasonValue === 'other' ? 'Explain' : 'Details (optional)'} rows={3}
          maxLength={DETAILS_MAX} value={details} onChange={(event) => setDetails(event.target.value)} error={errors.details}
          hint="The student reads this." />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{isLoading ? 'Hiding...' : 'Hide review'}</Button>
        </div>
      </form>
    </Modal>
  )
}

export default HideReviewModal
