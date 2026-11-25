import { useState } from 'react'
import { BadgeCheck, Clock, FileUp, RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Badge from '../../components/ui/Badge'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import { getVerificationStatus, requestVerification } from '../../services/ownerService'
import { VERIFICATION_STATUSES } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import { getErrorMessage } from '../../utils/getErrorMessage'

// The same rules as the server (server/src/utils/documentUpload.js)
const ALLOWED_TYPES = ['application/pdf', 'image/jpeg', 'image/png']
const MAX_SIZE_MB = 5

// Checks the file before sending it, so the owner gets a clear message without waiting for the upload
function checkFile(file) {
  if (!file) return 'Choose a document first'
  if (!ALLOWED_TYPES.includes(file.type)) return 'Only PDF, JPG or PNG documents are allowed'
  if (file.size > MAX_SIZE_MB * 1024 * 1024) return `The document must be ${MAX_SIZE_MB} MB or less`
  return ''
}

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
    const problem = checkFile(file)
    setFileError(problem)
    if (problem) return

    setIsUploading(true)
    try {
      await requestVerification(file)
      setSuccessMessage('Your document was sent. An admin will review it soon, and you will get a notification.')
      setFile(null)
      refetch()
    } catch (uploadError) {
      setErrorMessage(getErrorMessage(uploadError, 'Could not send the document. Please try again.'))
    } finally {
      setIsUploading(false)
    }
  }

  if (isLoading && !verification) return <div className="py-16"><Loader label="Loading your verification" /></div>
  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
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
          <h2 className="flex items-center gap-2 text-lg font-bold"><BadgeCheck size={20} aria-hidden="true" />Get verified</h2>
          <p className="mt-1 text-sm text-neutral-600">Verified owners get a badge on every listing, so students trust them more.</p>
        </div>
        <Badge variant={statusItem?.badge}>{statusItem?.label || status}</Badge>
      </div>

      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      {status === 'approved' && <p className="text-sm">You are a verified owner. Students see the badge on your listings.</p>}
      {status === 'pending' && (
        <p className="flex items-start gap-2 text-sm">
          <Clock size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {documentName} was sent on {formatShortDate(submittedAt)} and is waiting for an admin.
        </p>
      )}
      {status === 'rejected' && (
        <div className="rounded-lg border border-neutral-200 bg-neutral-50 p-3 text-sm">
          <p className="font-semibold">Your last document was not accepted</p>
          <p className="mt-1 text-neutral-600">{note}</p>
        </div>
      )}

      {canUpload && (
        <form onSubmit={handleSubmit} noValidate className="space-y-3">
          <div>
            <label htmlFor="verificationDocument" className="mb-1.5 block text-sm font-medium">
              {status === 'rejected' ? 'Upload a new document' : 'Proof that you own or manage the place'}
            </label>
            <input
              id="verificationDocument"
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(event) => { setFile(event.target.files[0] || null); setFileError('') }}
              aria-invalid={fileError ? 'true' : 'false'}
              className="block w-full text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-4 file:py-2.5 file:text-sm file:font-semibold hover:file:bg-neutral-200"
            />
            <p className="mt-1.5 text-xs text-neutral-500">A property deed, a lease, or a letter from the building management. PDF, JPG or PNG, up to {MAX_SIZE_MB} MB. Only admins can see it.</p>
            {fileError && <p className="mt-1.5 text-sm text-red-600">{fileError}</p>}
          </div>
          <Button type="submit" isLoading={isUploading}>
            {!isUploading && <FileUp size={16} aria-hidden="true" />}
            {isUploading ? 'Sending...' : 'Send for review'}
          </Button>
        </form>
      )}
    </section>
  )
}

export default VerificationCard
