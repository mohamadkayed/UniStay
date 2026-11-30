import { useSearchParams } from 'react-router-dom'
import Alert from '../../components/ui/Alert'
import Tabs from '../../components/ui/Tabs'
import DashboardLayout from '../../layout/DashboardLayout'
import { HIDE_AFTER_DAYS, STALE_AFTER_DAYS } from '../../utils/constants'
import ReferenceLists from './platform/ReferenceLists'
import UniversitiesTab from './platform/UniversitiesTab'
import FreshnessRules from './stale/FreshnessRules'
import { t } from '../../utils/i18n'

const TABS = [
  { value: 'universities', label: t('Universities') },
  { value: 'lists', label: t('Reference lists') },
  { value: 'freshness', label: t('Freshness rules') },
]

// Screen 37: the data the whole platform is built on. Only universities can be changed here;
// the other two tabs are read-only (the tab is in the URL, so a refresh keeps it).
function PlatformData() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = searchParams.get('tab') || 'universities'

  return (
    <DashboardLayout>
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('Platform data')}</h1>
          <p className="mt-2 text-neutral-600">{t('Universities and campuses students choose from, and the fixed lists the platform uses.')}</p>
        </div>
        <Tabs label={t('Platform data')} tabs={TABS} activeTab={tab} onChange={(value) => setSearchParams(value === 'universities' ? {} : { tab: value })} />

        {tab === 'universities' && <UniversitiesTab />}
        {tab === 'lists' && <ReferenceLists />}
        {tab === 'freshness' && (
          <div className="space-y-4">
            <FreshnessRules rules={{ staleDays: STALE_AFTER_DAYS, hideDays: HIDE_AFTER_DAYS }} />
            <Alert type="info">{t('The same numbers are in server/src/utils/freshness.js. Changing them is a code change. The Stale listings page applies them.')}</Alert>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}

export default PlatformData
