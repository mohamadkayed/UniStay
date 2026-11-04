import { useState } from 'react'
import { useParams } from 'react-router-dom'
import Tabs from '../../components/ui/Tabs'
import DashboardLayout from '../../layout/DashboardLayout'
import DormRequests from './requests/DormRequests'
import RoommateRequests from './requests/RoommateRequests'

const DORM_TAB = 'dorm'
const tabs = [
  { value: DORM_TAB, label: 'Dorm requests' },
  { value: 'roommate', label: 'Roommate requests' },
]

function MyRequests() {
  const { requestId } = useParams()
  const [activeTab, setActiveTab] = useState(DORM_TAB)
  // On phones an open conversation is its own page, so the title and tabs are hidden
  const isThreadOpen = Boolean(requestId) && activeTab === DORM_TAB

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div className={`space-y-6 ${isThreadOpen ? 'hidden lg:block' : ''}`}>
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Inquiries</h1>
            <p className="mt-2 text-neutral-600">Questions you&apos;ve sent to property owners and their replies.</p>
          </div>
          <Tabs label="Request types" tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
        </div>

        {activeTab === DORM_TAB ? <DormRequests requestId={requestId} /> : <RoommateRequests />}
      </div>
    </DashboardLayout>
  )
}

export default MyRequests
