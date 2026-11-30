import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import DormCard from '../../components/common/DormCard'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import useSavedDorms from '../../hooks/useSavedDorms'
import { getDorms } from '../../services/dormService'
import { t } from '../../utils/i18n'

// The 3 newest dorms shown on the home page
function FeaturedDorms() {
  const { data: result, isLoading, error } = useFetch(() => getDorms({ sort: 'newest', limit: 3 }), [])
  const { canSave, isSaved, toggleSave } = useSavedDorms()

  // The landing page still works without this section (e.g. backend offline), so on error we just hide it
  if (error) return null

  return (
    <section className="border-y border-neutral-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{t('Student favourites')}</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Homes close to campus')}</h2>
            <p className="mt-2 text-neutral-500">{t('Carefully reviewed spaces with costs you can actually plan for.')}</p>
          </div>
          <Link
            to="/search"
            className={[
              'inline-flex',           // Flexbox, but sized to its content
              'items-center',          // Center the children vertically
              'gap-2',                 // Space between the children: 0.5rem
              'self-start',            // Align itself to the start
              'rounded-lg',            // Rounded corners
              'border',                // 1px border on all sides
              'border-neutral-300',    // Light gray border
              'px-4',                  // Space inside, left and right: 1rem
              'py-2.5',                // Space inside, top and bottom: 0.625rem
              'text-sm',               // Small text
              'font-semibold',         // Semi-bold text
              'hover:bg-neutral-100',  // On hover: light gray background
              'sm:self-auto',          // From 640px wide: align itself like its siblings
            ].join(' ')}
          >
           {t('View all homes')}
            <ArrowRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-16"><Loader size={32} label={t('Loading dorms')} /></div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.dorms.map((dorm) => (
              <DormCard key={dorm._id} dorm={dorm} showSaveButton={canSave}
                isSaved={isSaved(dorm._id)} onToggleSave={toggleSave} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedDorms
