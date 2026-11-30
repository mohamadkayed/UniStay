import StarRating from '../../../components/ui/StarRating'
import { REVIEW_CATEGORIES } from '../../../utils/constants'
import { plural, t } from '../../../utils/i18n'

const STARS = [5, 4, 3, 2, 1]

// The summary calculated by the server over ALL the reviews (not just the page on screen):
// { count, average, cleanliness, value, location, owner, stars: { 5: 3, 4: 1, ... } }
// Shows the average, the total, each category's average, and 5★ → 1★ bars made of plain divs.
function ReviewSummary({ summary }) {
  return (
    <section className="grid gap-6 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6 md:grid-cols-[180px_1fr_1fr]">
      <div>
        <p className="text-5xl font-extrabold tracking-tight">{summary.average ?? '–'}</p>
        <div className="mt-2"><StarRating value={summary.average || 0} size={18} /></div>
        <p className="mt-1 text-sm text-neutral-500">{plural(summary.count, '1 review', '{0} reviews')}</p>
      </div>

      <ul className="space-y-1.5 text-sm" aria-label={t('Stars distribution')}>
        {STARS.map((stars) => {
          const count = summary.stars[stars] || 0
          // The bar's width is this star's share of all reviews
          const percent = summary.count === 0 ? 0 : Math.round((count / summary.count) * 100)
          return (
            <li key={stars} className="flex items-center gap-3">
              <span className="w-6 shrink-0 font-semibold">{stars}★</span>
              <div className="h-2 flex-1 overflow-hidden rounded-full bg-neutral-100">
                <div className="h-full rounded-full bg-black" style={{ width: `${percent}%` }} />
              </div>
              <span className="w-6 shrink-0 text-end text-neutral-500">{count}</span>
            </li>
          )
        })}
      </ul>

      <dl className="grid grid-cols-2 gap-3 text-sm md:grid-cols-1">
        {REVIEW_CATEGORIES.map((category) => (
          <div key={category.value} className="flex items-center justify-between gap-2">
            <dt className="text-neutral-600">{category.label}</dt>
            <dd className="font-semibold">{summary[category.value] ?? '–'}</dd>
          </div>
        ))}
      </dl>
    </section>
  )
}

export default ReviewSummary
