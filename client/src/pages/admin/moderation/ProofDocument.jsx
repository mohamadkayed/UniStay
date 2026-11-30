import { useState } from 'react'
import { FileText, TriangleAlert } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import { getListingProof } from '../../../services/adminService'
import { formatShortDate } from '../../../utils/formatDate'
import { getBlobErrorMessage } from '../../../utils/getErrorMessage'
import { openFileInNewTab } from '../../../utils/openFileInNewTab'
import { t } from '../../../utils/i18n'

// The owner's deed or lease for this listing, so the admin can check the owner may rent the place.
// A listing sent before the proof was required has none: the admin still decides, with a warning.
function ProofDocument({ listing }) {
  const [errorMessage, setErrorMessage] = useState('')
  const [isOpening, setIsOpening] = useState(false) // the button is disabled meanwhile, so a double click opens one tab

  // Why a normal link can't open the file: see utils/openFileInNewTab.js
  const handleView = async () => {
    setErrorMessage('')
    setIsOpening(true)
    try {
      await openFileInNewTab(() => getListingProof(listing._id))
    } catch (error) {
      // The server's own message, e.g. "The document file is missing. Ask the owner to upload it again."
      setErrorMessage(await getBlobErrorMessage(error, t('Could not open the document. Please try again.')))
    } finally {
      setIsOpening(false)
    }
  }

  return (
    <section className="space-y-3 rounded-xl border border-neutral-200 bg-white p-5 text-sm">
      <h2 className="font-bold">{t('Proof of ownership')}</h2>
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}
      {listing.proof ? (
        <>
          <p className="flex items-start gap-2"><FileText size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
            <span className="min-w-0 break-words"><span className="font-semibold">{listing.proof.name}</span> {t('· sent {0}', [formatShortDate(listing.proof.uploadedAt)])}</span>
          </p>
          <Button variant="secondary" onClick={handleView} isLoading={isOpening}>
            {!isOpening && <FileText size={16} aria-hidden="true" />}{isOpening ? t('Opening...') : t('View document')}
          </Button>
        </>
      ) : (
        <p className="flex items-start gap-2 text-neutral-700">
          <TriangleAlert size={16} className="mt-0.5 shrink-0" aria-hidden="true" />
          {t('No document. This listing was sent before a proof was required, so decide with the other details.')}
        </p>
      )}
    </section>
  )
}

export default ProofDocument
