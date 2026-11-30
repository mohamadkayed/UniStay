import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import DormCard from '../../components/common/DormCard'
import useSavedDorms from '../../hooks/useSavedDorms'
import { t } from '../../utils/i18n'

// The results area: loading, error, empty or the grid of dorms + pagination
function SearchResults({ result, isLoading, error, onRetry, onClearFilters, onPageChange, universityName }) {
  const { canSave, isSaved, toggleSave, saveError } = useSavedDorms()

  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={onRetry} className="mt-3">
          <RotateCw size={16} aria-hidden="true" />
          {t('Try again')}
        </Button>
      </Alert>
    )
  }

  // First load: nothing to show yet
  if (!result) return <div className="py-32"><Loader size={36} label={t('Loading dorms')} /></div>

  if (result.total === 0 && !isLoading) {
    return (
      <EmptyState title={t('No dorms match your filters')} message={t('Try a higher budget, another city or fewer amenities.')}>
        <Button variant="secondary" onClick={onClearFilters}>{t('Clear filters')}</Button>
      </EmptyState>
    )
  }

  return (
    <div className="space-y-8">
      {saveError && <Alert type="error">{saveError}</Alert>}

      {/* While new results load, the old ones stay visible but faded */}
      <div className={`grid gap-6 sm:grid-cols-2 xl:grid-cols-3 ${isLoading ? 'opacity-50' : ''}`} aria-busy={isLoading}>
        {result.dorms.map((dorm) => (
          <DormCard
            key={dorm._id}
            dorm={dorm}
            universityName={universityName}
            showSaveButton={canSave}
            isSaved={isSaved(dorm._id)}
            onToggleSave={toggleSave}
          />
        ))}
      </div>

      <Pagination currentPage={result.page} totalPages={result.pages} onPageChange={onPageChange} />
    </div>
  )
}

export default SearchResults
