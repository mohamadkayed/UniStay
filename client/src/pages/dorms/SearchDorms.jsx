import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { SlidersHorizontal } from 'lucide-react'
import Filters from '../../components/common/Filters'
import Button from '../../components/ui/Button'
import Select from '../../components/ui/Select'
import useFetch from '../../hooks/useFetch'
import { getDorms } from '../../services/dormService'
import { getUniversities } from '../../services/universityService'
import { SORT_OPTIONS } from '../../utils/constants'
import SearchResults from './SearchResults'
import { readFilters, toSearchParams } from './searchFilters'
import { plural, t } from '../../utils/i18n'

const RESULTS_PER_PAGE = 9

function SearchDorms() {
  // The filters live in the URL (?city=...&maxRent=...), so a search can be shared or bookmarked
  const [searchParams, setSearchParams] = useSearchParams()
  const [isFiltersOpen, setIsFiltersOpen] = useState(false) // only used for the phone panel
  const filters = readFilters(searchParams)

  const { data: universities } = useFetch(getUniversities, [])
  // Runs again every time the URL (filters, sort or page) changes
  const { data: result, isLoading, error, refetch } = useFetch(
    () => getDorms({ ...filters, limit: RESULTS_PER_PAGE }),
    [searchParams.toString()],
  )

  // Used to write "near AUB" in the title
  const selectedUniversity = (universities || []).find((item) => item._id === filters.university)

  const handleApplyFilters = (newFilters) => {
    // New filters → back to page 1, keep the chosen sort
    setSearchParams(toSearchParams({ ...newFilters, sort: filters.sort, page: 1 }))
    setIsFiltersOpen(false)
  }

  // Removes every filter but keeps the chosen sort
  const handleClearFilters = () => {
    setSearchParams(toSearchParams({ sort: filters.sort }))
    setIsFiltersOpen(false)
  }

  const handleSortChange = (event) => {
    setSearchParams(toSearchParams({ ...filters, sort: event.target.value, page: 1 }))
  }

  const handlePageChange = (page) => {
    setSearchParams(toSearchParams({ ...filters, page }))
    // Go back to the top so the user sees the first dorm of the new page
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // The filter part of the URL (without sort and page). Used as a key so the Filters form
  // starts again from the URL whenever the filters change from outside (Clear, landing page search…).
  const filtersKey = JSON.stringify({ ...filters, sort: '', page: '' })

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {result ? plural(result.total, '1 dorm found', '{0} dorms found') : t('Searching dorms...')}
            {selectedUniversity && <span className="text-neutral-500"> {t('near {0}', [selectedUniversity.shortName])}</span>}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">{t('The all-in price adds generator, electricity, water and internet to the rent.')}</p>
        </div>

        <div className="flex items-end gap-3">
          <Button variant="secondary" onClick={() => setIsFiltersOpen(true)} className="lg:hidden">
            <SlidersHorizontal size={16} aria-hidden="true" />
           {t('Filters')}
          </Button>
          <Select id="sort" label={t('Sort by')} placeholder="" options={SORT_OPTIONS}
            value={filters.sort} onChange={handleSortChange} className="w-48" />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Desktop: sticky sidebar. Mobile: full-screen panel opened by the Filters button. */}
        <aside
          className={`${isFiltersOpen ? 'fixed inset-0 z-50 overflow-y-auto bg-white p-5' : 'hidden'} lg:sticky lg:top-24 lg:block lg:self-start lg:rounded-xl lg:border lg:border-neutral-200 lg:bg-white lg:p-5`}
        >
          <Filters
            key={filtersKey}
            filters={filters}
            universities={universities}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
            onClose={() => setIsFiltersOpen(false)}
          />
        </aside>

        <SearchResults
          result={result}
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          onClearFilters={handleClearFilters}
          onPageChange={handlePageChange}
          universityName={selectedUniversity?.shortName}
        />
      </div>
    </div>
  )
}

export default SearchDorms
