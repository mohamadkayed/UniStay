import { useState } from 'react'
import { Send } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import { sendMessage } from '../../../services/requestService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

// The box at the bottom of a conversation. onSent gives the new message to the parent, which shows it.
function MessageForm({ requestId, onSent }) {
  const [text, setText] = useState('')
  const [textError, setTextError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    if (!text.trim()) {
      setTextError(t('Write a message first'))
      return
    }
    setTextError('')

    setIsSending(true)
    try {
      const message = await sendMessage(requestId, text.trim())
      setText('') // clear the box only after the message was really sent
      onSent(message)
    } catch (error) {
      // The typed text stays in the box, so the student can try again
      setErrorMessage(getErrorMessage(error, t('Could not send your message. Please try again.')))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3 border-t border-neutral-200 p-4">
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}
      <div className="flex items-start gap-2">
        <Input id="messageText" label={t('Your message')} placeholder={t('Write a message...')} className="min-w-0 flex-1"
          value={text} onChange={(event) => setText(event.target.value)} error={textError} />
        {/* mt-7 lines the button up with the input, below its label */}
        <Button type="submit" isLoading={isSending} className="mt-7 shrink-0">
          {!isSending && <Send size={16} aria-hidden="true" className="rtl:-scale-x-100" />}
         {t('Send')}
        </Button>
      </div>
    </form>
  )
}

export default MessageForm
