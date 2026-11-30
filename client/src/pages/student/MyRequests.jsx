import { useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import Tabs from '../../components/ui/Tabs'
import DashboardLayout from '../../layout/DashboardLayout'
import DormRequests from './requests/DormRequests'
import RoommateRequests from './requests/RoommateRequests'
import { t } from '../../utils/i18n'

const DORM_TAB = 'dorm'
const ROOMMATE_TAB = 'roommate'
const tabs = [
  { value: DORM_TAB, label: t('Dorm requests') },
  { value: ROOMMATE_TAB, label: t('Roommate requests') },
]

function MyRequests() {
  const { requestId } = useParams()
  // A link can open the roommate tab directly: /student/requests?tab=roommate
  const [searchParams] = useSearchParams()
  const [activeTab, setActiveTab] = useState(searchParams.get('tab') === ROOMMATE_TAB ? ROOMMATE_TAB : DORM_TAB)
  // On phones an open conversation is its own page, so the title and tabs are hidden
  const isThreadOpen = Boolean(requestId) && activeTab === DORM_TAB

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className={`space-y-6 ${isThreadOpen ? 'hidden lg:block' : ''}`}>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Inquiries')}</h1>
            <p className="mt-2 text-neutral-600">{t('Questions you\'ve sent to property owners and their replies.')}</p>
          </div>
          <Tabs label={t('Request types')} tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>

        {activeTab === DORM_TAB ? <DormRequests requestId={requestId} /> : <RoommateRequests />}
      </div>
    </DashboardLayout>
  )
}

export default MyRequests
