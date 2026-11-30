import { useState } from 'react'
import { BadgeCheck, Clock, FileUp, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import { getVerificationStatus, requestVerification } from '../../services/ownerService'
import { checkDocumentFile, DOCUMENT_MAX_SIZE_MB } from '../../utils/checkDocumentFile'
import { VERIFICATION_STATUSES } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { t } from '../../utils/i18n'

// "Get verified": the owner sends a document (property deed, lease, building letter) and an admin checks it.
// Verified owners get a badge on every listing. After a rejection the owner reads why and can send a new one.
function VerificationCard() {
  const { data: verification, isLoading, error, refetch } = useFetch(getVerificationStatus, [])
  const [file, setFile] = useState(null)
  const [fileError, setFileError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    const problem = checkDocumentFile(file)
    setFileError(problem)
    if (problem) return

    setIsUploading(true)
    try {
      await requestVerification(file)
      setSuccessMessage(t('Your document was sent. An admin will review it soon, and you will get a notification.'))
      setFile(null)
      refetch()
    } catch (uploadError) {
      setErrorMessage(getErrorMessage(uploadError, t('Could not send the document. Please try again.')))
    } finally {
      setIsUploading(false)
    }
  }

  if (isLoading && !verification) return <div className="py-16"><Loader label={t('Loading your verification')} /></div>
  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  }

  const { status, note, documentName, submittedAt } = verification
  const statusItem = VERIFICATION_STATUSES.find((item) => item.value === status)
  // A new document can be sent only before the first request or after a rejection
  const canUpload = status === 'unverified' || status === 'rejected'

  return (
    <section className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-bold"><BadgeCheck size={20} aria-hidden="true" />{t('Get verified')}</h2>
          <p className="mt-1 text-sm text-neutral-600">{t('Verified owners get a badge on every listing, so students trust them more.')}</p>
        </div>
        <Badge variant={statusItem?.badge}>{statusItem?.label || status}</Badge>
      </div>

      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      {status === 'approved' && <p className="text-sm">{t('You are a verified owner. Students see the badge on your listings.')}</p>}
      {status === 'pending' && (
        <p className="flex items-start gap-2 text-sm">
          <Clock size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t('{0} was sent on {1} and is waiting for an admin.', [documentName, formatShortDate(submittedAt)])}
        </p>
      )}
      {status === 'rejected' && (
        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm">
          <p className="font-semibold">{t('Your last document was not accepted')}</p>
          <p className="mt-1 text-neutral-600">{note}</p>
        </div>
      )}

      {canUpload && (
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label htmlFor="verificationDocument" className="mb-1.5 block text-sm font-medium">
              {status === 'rejected' ? t('Upload a new document') : t('Proof that you own or manage the place')}
            </label>
            <input
              id="verificationDocument"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(event) => { setFile(event.target.files[0] || null); setFileError('') }}
              aria-invalid={fileError ? 'true' : 'false'}
              className="block w-full text-sm file:me-3 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-4 file:py-2.5 file:text-sm file:font-semibold hover:file:bg-neutral-200"
            />
            <p className="mt-1.5 text-xs text-neutral-500">{t('A property deed, a lease, or a letter from the building management. PDF, JPG or PNG, up to {0} MB. Only admins can see it.', [DOCUMENT_MAX_SIZE_MB])}</p>
            {fileError && <p className="mt-1.5 text-sm text-red-600">{fileError}</p>}
          </div>
          <Button type="submit" isLoading={isUploading}>
            {!isUploading && <FileUp size={16} aria-hidden="true" />}
            {isUploading ? t('Sending...') : t('Send for review')}
          </Button>
        </form>
      )}
    </section>
  )
}

export default VerificationCard
