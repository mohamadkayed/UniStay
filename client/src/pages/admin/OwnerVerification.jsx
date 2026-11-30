import { useState } from 'react'
import { BadgeCheck, FileText, RotateCw, X } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import DataTable from '../../components/ui/DataTable'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import { refreshAdminBadges } from '../../hooks/useAdminBadges'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getVerificationDocument, getVerifications } from '../../services/adminService'
import { formatShortDate } from '../../utils/formatDate'
import { getBlobErrorMessage } from '../../utils/getErrorMessage'
import { openFileInNewTab } from '../../utils/openFileInNewTab'
import VerificationDecisionModal from './verifications/VerificationDecisionModal'
import { t } from '../../utils/i18n'

// Screen 32: owners waiting for the "Verified owner" badge, oldest request first.
// The admin opens the document, then verifies or rejects (with a note the owner reads).
function OwnerVerification() {
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useFetch(() => getVerifications({ page }), [page])
  // The open decision: { request, decision: 'approved' or 'rejected' }, or null when no modal is open
  const [decision, setDecision] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [documentError, setDocumentError] = useState('')
  // The request whose document is being downloaded: its button shows a spinner and can't open a second tab
  const [openingId, setOpeningId] = useState('')

  // Why a normal link can't open the document: see utils/openFileInNewTab.js
  const handleViewDocument = async (request) => {
    setDocumentError('')
    setOpeningId(request._id)
    try {
      await openFileInNewTab(() => getVerificationDocument(request.owner._id))
    } catch (error) {
      setDocumentError(await getBlobErrorMessage(error, t('Could not open {0}\'s document. Please try again.', [request.owner.fullName])))
    } finally {
      setOpeningId('')
    }
  }

  const handleDone = (message) => {
    setDecision(null)
    setSuccessMessage(message)
    refetch()
    refreshAdminBadges() // one owner less in the "Owner verification" badge
  }

  const columns = [
    { key: 'owner', label: t('Owner'), render: (row) => <span className="font-semibold">{row.owner.fullName}</span> },
    { key: 'email', label: t('Email'), render: (row) => <span className="break-all text-neutral-600">{row.owner.email}</span> },
    { key: 'phone', label: t('Phone'), render: (row) => row.owner.phone || '–' },
    { key: 'listingsCount', label: t('Listings') },
    { key: 'submittedAt', label: t('Submitted'), render: (row) => <span className="whitespace-nowrap">{formatShortDate(row.submittedAt)}</span> },
    {
      key: 'actions',
      label: t('Actions'),
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => handleViewDocument(row)} isLoading={openingId === row._id}>
            {openingId !== row._id && <FileText size={16} aria-hidden="true" />}{t('View document')}<span className="sr-only"> {t('of {0}', [row.owner.fullName])}</span>
          </Button>
          <Button onClick={() => setDecision({ request: row, decision: 'approved' })}>
            <BadgeCheck size={16} aria-hidden="true" />{t('Verify')}<span className="sr-only"> {row.owner.fullName}</span>
          </Button>
          <Button variant="ghost" onClick={() => setDecision({ request: row, decision: 'rejected' })}>
            <X size={16} aria-hidden="true" />{t('Reject')}<span className="sr-only"> {row.owner.fullName}</span>
          </Button>
        </div>
      ),
    },
  ]

  let content
  if (isLoading && !data) content = <div className="py-24"><Loader size={32} label={t('Loading requests')} /></div>
  else if (error) {
    content = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
      </Alert>
    )
  } else {
    content = (
      <>
        <p className="text-sm text-neutral-500">{t('{0} waiting', [data.total])}</p>
        <DataTable caption={t('Owners waiting for verification')} columns={columns} rows={data.requests}
          emptyTitle={t('No owners waiting')} emptyMessage={t('When an owner sends a document, it shows up here.')} />
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('Owner verification')}</h1>
          <p className="mt-2 text-neutral-600">{t('Check each owner\'s document, then verify them or say what is missing. Oldest requests first.')}</p>
        </div>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {documentError && <Alert type="error">{documentError}</Alert>}
        <section aria-label={t('Waiting owners')} className="space-y-3">{content}</section>
      </div>

      {/* A new key per request + decision, so a note typed for one owner never shows for another */}
      {decision && (
        <VerificationDecisionModal key={`${decision.request._id}-${decision.decision}`} request={decision.request}
          decision={decision.decision} onClose={() => setDecision(null)} onDone={handleDone} />
      )}
    </DashboardLayout>
  )
}

export default OwnerVerification
