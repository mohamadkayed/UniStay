import { useState } from 'react'
import { Check, X } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Select from '../../../components/ui/Select'
import Textarea from '../../../components/ui/Textarea'
import { reviewListing } from '../../../services/adminService'
import { LISTING_REJECT_REASONS } from '../../../utils/constants'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

const MESSAGE_MIN = 5 // the same limits as the server (admin.rules.js)
const MESSAGE_MAX = 1000

// Approve, or reject with a message. Choosing a common reason fills the message, and the admin can still edit it.
// onDone(result, successMessage): result is the server's answer { status, nextListingId }.
function DecisionPanel({ listing, onDone }) {
  const [reason, setReason] = useState('')
  const [message, setMessage] = useState('')
  const [messageError, setMessageError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  // Which button is sending: 'approved', 'rejected' or '' (none). Only that one shows the spinner.
  const [sending, setSending] = useState('')

  const handleReasonChange = (event) => {
    const chosen = LISTING_REJECT_REASONS.find((item) => item.value === event.target.value)
    setReason(event.target.value)
    if (chosen) setMessage(chosen.message)
    setMessageError('')
  }

  const sendDecision = async (decision) => {
    setErrorMessage('')
    setSending(decision)
    try {
      // An approval sends no message: the server writes the default "your listing is live" text
      const result = await reviewListing(listing._id, decision, decision === 'rejected' ? message.trim() : '')
      onDone(result, decision === 'approved' ? t('"{0}" is now live.', [listing.title]) : t('"{0}" was sent back to the owner.', [listing.title]))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not save the decision. Please try again.')))
      setSending('')
    }
  }

  const handleReject = (event) => {
    event.preventDefault()
    if (message.trim().length < MESSAGE_MIN) {
      setMessageError(t('Tell the owner what to fix: choose a reason or write a message'))
      return
    }
    setMessageError('')
    sendDecision('rejected')
  }

  return (
    <section className="space-y-4 rounded-xl border-2 border-black bg-white p-5">
      <h2 className="font-bold">{t('Your decision')}</h2>
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      <Button className="w-full" onClick={() => sendDecision('approved')} isLoading={sending === 'approved'} disabled={Boolean(sending)}>
        {sending !== 'approved' && <Check size={16} aria-hidden="true" />}
        {sending === 'approved' ? t('Approving...') : t('Approve listing')}
      </Button>

      <form onSubmit={handleReject} noValidate className="space-y-3 border-t border-neutral-200 pt-4">
        <Select id="rejectReason" label={t('Reject: common reason')} placeholder={t('Choose a reason (optional)')}
          options={LISTING_REJECT_REASONS} value={reason} onChange={handleReasonChange} />
        <Textarea id="rejectMessage" label={t('Message to the owner')} rows={4} maxLength={MESSAGE_MAX} value={message}
          onChange={(event) => setMessage(event.target.value)} error={messageError}
          hint={t('The owner reads this on their feedback page.')} />
        <Button type="submit" variant="secondary" className="w-full" isLoading={sending === 'rejected'} disabled={Boolean(sending)}>
          {sending !== 'rejected' && <X size={16} aria-hidden="true" />}
          {sending === 'rejected' ? t('Rejecting...') : t('Reject with message')}
        </Button>
      </form>
    </section>
  )
}

export default DecisionPanel
