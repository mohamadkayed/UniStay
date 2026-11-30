import { useState } from 'react'
import { FileCheck2 } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import { uploadListingProof } from '../../../services/ownerService'
import { checkDocumentFile, DOCUMENT_MAX_SIZE_MB } from '../../../utils/checkDocumentFile'
import { formatShortDate } from '../../../utils/formatDate'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

// The deed or lease of THIS listing: it shows the owner may rent this place. The admin reads it before approving.
// Only a draft or a rejected listing can change it (a pending one is being checked, a live one was approved with it).
// onUploaded: the page loads the listing again, so the checklist ticks this item.
function ProofCard({ listing, onUploaded }) {
  const [file, setFile] = useState(null)
  const [inputKey, setInputKey] = useState(0) // a new key empties the file box after a successful upload
  const [fileError, setFileError] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  if (listing.status !== 'draft' && listing.status !== 'rejected') return null

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')
    const problem = checkDocumentFile(file)
    setFileError(problem)
    if (problem) return

    setIsUploading(true)
    try {
      await uploadListingProof(listing._id, file)
      setSuccessMessage(t('The document was saved.'))
      setFile(null)
      setInputKey(inputKey + 1)
      onUploaded()
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not send the document. Please try again.')))
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <section id="proof-card" className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5">
      <h2 className="flex items-center gap-2 font-bold"><FileCheck2 size={18} aria-hidden="true" />{t('Proof of ownership')}</h2>
      <p className="text-sm text-neutral-600">
        {t('A property deed, a lease, or a letter from the building management that shows you may rent this place. Only admins can open it. Students never see it.')}
      </p>
      {listing.proof && (
        <p className="rounded-lg bg-neutral-50 px-3 py-2 text-sm">
          <span className="font-semibold">{listing.proof.name}</span> {t('· sent {0}', [formatShortDate(listing.proof.uploadedAt)])}
        </p>
      )}
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      <form onSubmit={handleSubmit} noValidate className="space-y-3">
        <div>
          <label htmlFor="listingProof" className="mb-1.5 block text-sm font-medium">{listing.proof ? t('Replace the document') : t('Choose the document')}</label>
          <input
            key={inputKey}
            id="listingProof"
            type="file"
            accept=".pdf,.jpg,.jpeg,.png"
            onChange={(event) => { setFile(event.target.files[0] || null); setFileError('') }}
            aria-invalid={fileError ? 'true' : 'false'}
            className="block w-full text-sm file:me-3 file:rounded-lg file:border-0 file:bg-neutral-100 file:px-4 file:py-2.5 file:text-sm file:font-semibold hover:file:bg-neutral-200"
          />
          <p className="mt-1.5 text-xs text-neutral-500">{t('PDF, JPG or PNG, up to {0} MB.', [DOCUMENT_MAX_SIZE_MB])}</p>
          {fileError && <p className="mt-1.5 text-sm text-red-600">{fileError}</p>}
        </div>
        <Button type="submit" variant={listing.proof ? 'secondary' : 'primary'} isLoading={isUploading}>
          {isUploading ? t('Sending...') : listing.proof ? t('Replace document') : t('Save document')}
        </Button>
      </form>
    </section>
  )
}

export default ProofCard
