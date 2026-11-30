import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { RotateCcw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Loader from '../../components/ui/Loader'
import Select from '../../components/ui/Select'
import useFetch from '../../hooks/useFetch'
import { getDorm, getDorms } from '../../services/dormService'
import CostWorkspace from './CostWorkspace'
import { t } from '../../utils/i18n'

const MAX_DORMS_IN_LIST = 100

// The chosen dorm lives in the URL (/calculator?dormId=2), so a link can open the calculator for one dorm
function CostCalculator() {
  const [searchParams, setSearchParams] = useSearchParams()
  const dormId = searchParams.get('dormId') || ''
  const [resetCount, setResetCount] = useState(0)

  const { data: dormList, error: dormListError } = useFetch(() => getDorms({ limit: MAX_DORMS_IN_LIST }), [])
  const { data: dormData, isLoading: isDormLoading, error: dormError } = useFetch(
    () => (dormId ? getDorm(dormId) : Promise.resolve(null)),
    [dormId],
  )
  const dorm = dormId ? dormData : null

  const handleDormChange = (event) => {
    setSearchParams(event.target.value ? { dormId: event.target.value } : {})
  }

  const handleReset = () => {
    setSearchParams({})
    setResetCount(resetCount + 1)
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('True Cost Calculator')}</h1>
          <p className="mt-2 text-neutral-600">{t('Add every cost to see what a home really costs you.')}</p>
        </div>
        <div className="flex items-end gap-3">
          <Select id="startDorm" label={t('Start from a dorm')} placeholder={t('None, I\'ll type my own')} className="min-w-0 flex-1 sm:w-64"
            options={(dormList?.dorms || []).map((item) => ({ value: item._id, label: item.title }))}
            value={dormId} onChange={handleDormChange} />
          <Button variant="secondary" onClick={handleReset}>
            <RotateCcw size={16} aria-hidden="true" />
            {t('Reset')}
          </Button>
        </div>
      </div>

      {/* The calculator works without any dorm, so these are only notes, not a full-page error */}
      {dormListError && <Alert type="info" className="mt-6">{t('The dorm list could not be loaded. You can still type your own costs.')}</Alert>}
      {dormId && dormError && <Alert type="error" className="mt-6">{dormError}</Alert>}

      {dormId && isDormLoading ? (
        <div className="py-32"><Loader size={36} label={t('Loading dorm costs')} /></div>
      ) : (
        // A new key creates a new CostWorkspace, so its form starts again from this dorm (or empty after Reset)
        <CostWorkspace key={`${dormId}-${resetCount}`} dorm={dorm} />
      )}
    </div>
  )
}

export default CostCalculator
