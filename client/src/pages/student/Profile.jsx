import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import Tabs from '../../components/ui/Tabs'
import useFetch from '../../hooks/useFetch'
import DashboardLayout from '../../layout/DashboardLayout'
import { getUniversities } from '../../services/universityService'
import { getProfile } from '../../services/userService'
import HousingPreferences from './profile/HousingPreferences'
import PersonalInfo from './profile/PersonalInfo'
import RoommateProfile from './profile/RoommateProfile'
import Security from './profile/Security'
import { t } from '../../utils/i18n'

const tabs = [
  { value: 'personal', label: t('Personal info') },
  { value: 'housing', label: t('Housing preferences') },
  { value: 'roommate', label: t('Roommate profile') },
  { value: 'security', label: t('Security') },
]

async function loadProfilePage() {
  const [profile, universities] = await Promise.all([getProfile(), getUniversities()])
  return { profile, universities }
}

function Profile() {
  const { data, isLoading, error, refetch } = useFetch(loadProfilePage, [])
  // A link can open one tab directly, e.g. /student/profile?tab=housing
  const [searchParams] = useSearchParams()
  const tabInLink = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(tabs.some((tab) => tab.value === tabInLink) ? tabInLink : 'personal')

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
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Profile & preferences')}</h1>
          <p className="mt-2 text-neutral-600">{t('These settings shape your recommendations and roommate matches.')}</p>
        </div>

        <Tabs label={t('Profile sections')} tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

        {/* All tabs stay on the page and are only hidden, so unsaved changes survive switching tabs */}
        <div hidden={activeTab !== 'personal'}><PersonalInfo profile={data.profile} universities={data.universities} /></div>
        <div hidden={activeTab !== 'housing'}><HousingPreferences preferences={data.profile.preferences} /></div>
        <div hidden={activeTab !== 'roommate'}><RoommateProfile roommateProfile={data.profile.roommateProfile} /></div>
        <div hidden={activeTab !== 'security'}><Security /></div>
      </div>
    </DashboardLayout>
  )
}

export default Profile
