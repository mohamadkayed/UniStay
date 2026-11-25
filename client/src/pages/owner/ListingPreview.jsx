import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Eye, RotateCw } from 'lucide-react'
import PhotoGallery from '../../components/common/PhotoGallery'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getMyListing } from '../../services/ownerService'
import { getUniversities } from '../../services/universityService'
import { getProfile } from '../../services/userService'
import DormCostBox from '../dorms/DormCostBox'
import DormHeader from '../dorms/DormHeader'
import DormInfoSections from '../dorms/DormInfoSections'
import OwnerCard from '../dorms/OwnerCard'
import { getChecklist } from './listing-preview/listingChecklist'
import PreviewChecklist from './listing-preview/PreviewChecklist'
import SubmitPanel from './listing-preview/SubmitPanel'
import SubmitSuccess from './listing-preview/SubmitSuccess'

// The listing (any status), the universities (for "X km from campus") and the owner's own profile (for the owner card)
async function loadPreview(listingId) {
  const [listing, universities, profile] = await Promise.all([getMyListing(listingId), getUniversities(), getProfile()])
  return { listing, universities, profile }
}

// /owner/listings/:id/preview: the student page, built from the same sections, plus a checklist and the submit button
function ListingPreview() {
  const { id } = useParams()
  const { data, isLoading, error, errorStatus, refetch } = useFetch(() => loadPreview(id), [id])
  const [isSubmitted, setIsSubmitted] = useState(false)

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label="Loading the preview" /></div></DashboardLayout>

  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error">
          <p>{errorStatus === 404 ? 'This listing does not exist, or it is not yours.' : error}</p>
          {errorStatus !== 404 && <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>}
        </Alert>
      </DashboardLayout>
    )
  }

  const { listing, universities, profile } = data
  if (isSubmitted) return <DashboardLayout><SubmitSuccess title={listing.title} /></DashboardLayout>

  const university = universities.find((item) => item._id === listing.university)
  const checklist = getChecklist(listing)
  const isComplete = checklist.every((item) => item.isDone)
  // The card students see: the owner's public fields only (no phone)
  const owner = { fullName: profile.fullName, isVerified: profile.isVerified, createdAt: profile.createdAt, bio: profile.bio, contactHours: profile.contactHours }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <p className="flex items-center gap-2 rounded-xl bg-black px-4 py-3 text-sm font-semibold text-white">
          <Eye size={18} aria-hidden="true" />
          Preview — this is how students will see your listing
        </p>

        <DormHeader dorm={listing} showSaveButton={false} showShareButton={false} />
        <PhotoGallery photos={listing.photos} title={listing.title || 'Your listing'} />

        <div className="grid gap-10 pb-12 lg:grid-cols-[1fr_380px]">
          {/* The same sections as the public page (DormDetails), without the request form and reviews */}
          <div className="min-w-0">
            <DormInfoSections dorm={listing} university={university} />
          </div>

          <aside className="space-y-4 lg:sticky lg:top-6 lg:self-start">
            <PreviewChecklist listingId={listing._id} items={checklist} />
            <SubmitPanel listing={listing} isComplete={isComplete} onSubmitted={() => setIsSubmitted(true)} />
            <DormCostBox dorm={listing} />
            <OwnerCard owner={owner} />
          </aside>
        </div>
      </div>
    </DashboardLayout>
  )
}

export default ListingPreview
