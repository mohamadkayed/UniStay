import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import DormCard from '../../components/common/DormCard'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import useSavedDorms from '../../hooks/useSavedDorms'
import { getDorms } from '../../services/dormService'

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
            <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Student favourites</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Homes close to campus</h2>
            <p className="mt-2 text-neutral-500">Carefully reviewed spaces with costs you can actually plan for.</p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-2 self-start rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100 sm:self-auto"
          >
            View all homes
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-16"><Loader size={32} label="Loading dorms" /></div>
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
