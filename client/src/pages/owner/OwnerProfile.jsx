import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import Tabs from '../../components/ui/Tabs'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getProfile } from '../../services/userService'
import Security from '../student/profile/Security'
import OwnerPersonalInfo from './OwnerPersonalInfo'
import VerificationCard from './VerificationCard'
import { t } from '../../utils/i18n'

const tabs = [
  { value: 'personal', label: t('Personal info') },
  { value: 'security', label: t('Security') },
  { value: 'verification', label: t('Get verified') },
]

function OwnerProfile() {
  // Load the profile once when the page opens ([] = no dependencies)
  const { data: profile, isLoading, error, refetch } = useFetch(getProfile, [])
  // ?tab=verification opens that tab directly (the link in the "verified" or "rejected" notification)
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(tabs.some((tab) => tab.value === searchParams.get('tab')) ? searchParams.get('tab') : 'personal')

  if (isLoading) return <DashboardLayout><div className="py-32"><Loader size={36} label={t('Loading your profile')} /></div></DashboardLayout>

  if (error) {
    return (
      <DashboardLayout>
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </DashboardLayout>
    )
  }

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Profile')}</h1>
          <p className="mt-2 text-neutral-600">{t('Students see your name, bio and contact hours on every listing.')}</p>
        </div>

        <Tabs label={t('Profile sections')} tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {/* The tabs stay on the page and are only hidden, so unsaved changes survive switching tabs */}
        <div hidden={activeTab !== 'personal'}><OwnerPersonalInfo profile={profile} /></div>
        {/* The same change-password form students use: the endpoint is the same for every role */}
        <div hidden={activeTab !== 'security'} className="max-w-2xl"><Security /></div>
        <div hidden={activeTab !== 'verification'} className="max-w-2xl"><VerificationCard /></div>
      </div>
    </DashboardLayout>
  )
}

export default OwnerProfile
