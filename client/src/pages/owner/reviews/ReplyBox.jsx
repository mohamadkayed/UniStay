import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Textarea from '../../../components/ui/Textarea'
import { replyToReview } from '../../../services/ownerService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

const MIN_REPLY = 10
const MAX_REPLY = 500 // the same limits as the server and the Compass rule

// The inline reply form. With a saved reply it edits it (PUT), otherwise it creates the one reply (POST).
function ReplyBox({ review, onSaved, onCancel }) {
  const isEdit = Boolean(review.ownerReply)
  const [text, setText] = useState(review.ownerReply?.text || '')
  const [textError, setTextError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isSaving, setIsSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    const cleanText = text.trim()
    if (cleanText.length < MIN_REPLY) {
      setTextError(t('Write at least {0} characters', [MIN_REPLY]))
      return
    }
    setTextError('')

    setIsSaving(true)
    try {
      onSaved(await replyToReview(review._id, cleanText, isEdit))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not save your reply. Please try again.')))
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-3 rounded-lg bg-neutral-50 p-4">
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}
      <Textarea id={`reply-${review._id}`} label={isEdit ? t('Edit your reply') : t('Your reply')} rows={3} maxLength={MAX_REPLY}
        value={text} onChange={(event) => setText(event.target.value)} error={textError}
        placeholder={t('Thank the student, answer a concern, or explain what you changed.')}
        hint={t('Everyone who views the listing sees your reply.')} />
      <div className="flex flex-wrap justify-end gap-2">
        {onCancel && <Button variant="secondary" onClick={onCancel} disabled={isSaving}>{t('Cancel')}</Button>}
        <Button type="submit" isLoading={isSaving}>{isEdit ? t('Save reply') : t('Post reply')}</Button>
      </div>
    </form>
  )
}

export default ReplyBox
