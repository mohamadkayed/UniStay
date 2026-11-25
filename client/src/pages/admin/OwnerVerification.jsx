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
import VerificationDecisionModal from './verifications/VerificationDecisionModal'

// Screen 32: owners waiting for the "Verified owner" badge, oldest request first.
// The admin opens the document, then verifies or rejects (with a note the owner reads).
function OwnerVerification() {
  const [page, setPage] = useState(1)
  const { data, isLoading, error, refetch } = useFetch(() => getVerifications({ page }), [page])
  // The open decision: { request, decision: 'approved' or 'rejected' }, or null when no modal is open
  const [decision, setDecision] = useState(null)
  const [successMessage, setSuccessMessage] = useState('')
  const [documentError, setDocumentError] = useState('')

  // A normal <a href> link can't open the document: the browser would send no "Authorization" header,
  // and the server only sends the file to an admin's token. So we download it with axios (which adds the token)
  // as a "blob" (the raw file), make a temporary local address for it, and show that in a new tab.
  const handleViewDocument = async (request) => {
    setDocumentError('')
    // The tab is opened right away, inside the click: browsers block tabs opened later (after await) as pop-ups
    const newTab = window.open('', '_blank')
    try {
      const file = await getVerificationDocument(request.owner._id)
      const fileUrl = URL.createObjectURL(file)
      if (newTab) newTab.location.href = fileUrl
      else window.location.href = fileUrl // pop-ups blocked: show it in this tab
      // Free the memory once the new tab had time to load it
      setTimeout(() => URL.revokeObjectURL(fileUrl), 60 * 1000)
    } catch {
      newTab?.close()
      setDocumentError(`Could not open ${request.owner.fullName}'s document. Please try again.`)
    }
  }

  const handleDone = (message) => {
    setDecision(null)
    setSuccessMessage(message)
    refetch()
    refreshAdminBadges() // one owner less in the "Owner verification" badge
  }

  const columns = [
    { key: 'owner', label: 'Owner', render: (row) => <span className="font-semibold">{row.owner.fullName}</span> },
    { key: 'email', label: 'Email', render: (row) => <span className="break-all text-neutral-600">{row.owner.email}</span> },
    { key: 'phone', label: 'Phone', render: (row) => row.owner.phone || '–' },
    { key: 'listingsCount', label: 'Listings' },
    { key: 'submittedAt', label: 'Submitted', render: (row) => <span className="whitespace-nowrap">{formatShortDate(row.submittedAt)}</span> },
    {
      key: 'actions',
      label: 'Actions',
      render: (row) => (
        <div className="flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => handleViewDocument(row)}>
            <FileText size={16} aria-hidden="true" />View document<span className="sr-only"> of {row.owner.fullName}</span>
          </Button>
          <Button onClick={() => setDecision({ request: row, decision: 'approved' })}>
            <BadgeCheck size={16} aria-hidden="true" />Verify<span className="sr-only"> {row.owner.fullName}</span>
          </Button>
          <Button variant="ghost" onClick={() => setDecision({ request: row, decision: 'rejected' })}>
            <X size={16} aria-hidden="true" />Reject<span className="sr-only"> {row.owner.fullName}</span>
          </Button>
        </div>
      ),
    },
  ]

  let content
  if (isLoading && !data) content = <div className="py-24"><Loader size={32} label="Loading requests" /></div>
  else if (error) {
    content = (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
      </Alert>
    )
  } else {
    content = (
      <>
        <p className="text-sm text-neutral-500">{data.total} waiting</p>
        <DataTable caption="Owners waiting for verification" columns={columns} rows={data.requests}
          emptyTitle="No owners waiting" emptyMessage="When an owner sends a document, it shows up here." />
        <Pagination currentPage={page} totalPages={data.pages} onPageChange={setPage} />
      </>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">Owner verification</h1>
          <p className="mt-2 text-neutral-600">Check each owner's document, then verify them or say what is missing. Oldest requests first.</p>
        </div>
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {documentError && <Alert type="error">{documentError}</Alert>}
        <section aria-label="Waiting owners" className="space-y-3">{content}</section>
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
