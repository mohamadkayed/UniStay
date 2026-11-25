import { Link } from 'react-router-dom'
import { Check, X } from 'lucide-react'

// Each requirement with ✓ or ✗. A missing one links to the form step where the owner can fix it.
function PreviewChecklist({ listingId, items }) {
  const doneCount = items.filter((item) => item.isDone).length

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-bold">Ready to submit?</h2>
        <p className="text-sm text-neutral-500">{doneCount} of {items.length} done</p>
      </div>

      <ul className="mt-4 space-y-2.5 text-sm">
        {items.map((item) => (
          <li key={item.key} className="flex items-start gap-2.5">
            <span className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${item.isDone ? 'bg-black text-white' : 'bg-red-100 text-red-700'}`}>
              {item.isDone ? <Check size={13} aria-hidden="true" /> : <X size={13} aria-hidden="true" />}
            </span>
            {/* The ✓ / ✗ is only a picture, so screen readers get the words */}
            <span className="sr-only">{item.isDone ? 'Done:' : 'Missing:'}</span>
            <span className="min-w-0 flex-1">
              <span className={item.isDone ? 'text-neutral-700' : 'font-semibold'}>{item.label}</span>
              {!item.isDone && (
                <Link to={`/owner/listings/${listingId}/edit?step=${item.step}`} className="ml-2 rounded font-semibold underline hover:text-neutral-600">
                  Fix in step {item.step}
                </Link>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default PreviewChecklist
