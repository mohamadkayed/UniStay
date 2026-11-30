import { useParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getMyListing } from '../../services/ownerService'
import { getUniversities } from '../../services/universityService'
import ListingWizard from './listing-form/ListingWizard'
import { t } from '../../utils/i18n'

// New listing: only the universities are needed. Editing: the listing too, at the same time.
async function loadFormData(listingId) {
  const [universities, listing] = await Promise.all([getUniversities(), listingId ? getMyListing(listingId) : null])
  return { universities, listing }
}

// /owner/listings/new and /owner/listings/:id/edit. This page only loads the data; ListingWizard is the form.
function DormForm() {
  const { id } = useParams()
  const { data, isLoading, error, errorStatus, refetch } = useFetch(() => loadFormData(id), [id])

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading the form')} /></div></DashboardLayout>

  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error">
          <p>{errorStatus === 404 ? t('This listing does not exist, or it is not yours.') : error}</p>
          {errorStatus !== 404 && <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>}
        </Alert>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      {/* key: opening another listing (or "new") starts a fresh form instead of keeping the old values */}
      <ListingWizard key={id || 'new'} listing={data.listing} universities={data.universities} />
    </DashboardLayout>
  )
}

export default DormForm
