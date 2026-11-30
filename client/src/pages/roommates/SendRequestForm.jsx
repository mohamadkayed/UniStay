import { useState } from 'react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import { sendRoommateRequest } from '../../services/roommateService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { t } from '../../utils/i18n'

const MAX_MESSAGE_LENGTH = 200

// Lives inside the Modal, which only draws its content while open, so the form starts empty each time
function SendRequestForm({ userId, firstName, onSent, onCancel }) {
  const [message, setMessage] = useState('')
  const [messageError, setMessageError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    if (!message.trim()) {
      setMessageError(t('Write a short message'))
      return
    }
    setMessageError('')

    setIsSending(true)
    try {
      onSent(await sendRoommateRequest(userId, message.trim()))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not send your request. Please try again.')))
      setIsSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      <div>
        <label htmlFor="requestMessage" className="mb-1.5 block text-sm font-medium">{t('Your message')}</label>
        <textarea id="requestMessage" rows={4} maxLength={MAX_MESSAGE_LENGTH} placeholder={t('Hi {0}, are you still looking for a roommate?', [firstName])}
          value={message} onChange={(event) => setMessage(event.target.value)} aria-invalid={messageError ? 'true' : 'false'}
          className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black ${messageError ? 'border-red-500' : 'border-neutral-300'}`} />
        <div className="mt-1 flex justify-between gap-3">
          <p className="text-sm text-red-600">{messageError}</p>
          <p className="shrink-0 text-xs text-neutral-500">{message.length} / {MAX_MESSAGE_LENGTH}</p>
        </div>
      </div>

      <div className="flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onCancel}>{t('Cancel')}</Button>
        <Button type="submit" isLoading={isSending}>{t('Send request')}</Button>
      </div>
    </form>
  )
}

export default SendRequestForm
