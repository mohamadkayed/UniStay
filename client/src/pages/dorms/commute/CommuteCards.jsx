import { formatPrice } from '../../../utils/formatPrice'
import CommuteOption from './CommuteOption'
import { t } from '../../../utils/i18n'

// Phones and tablets: one card per dorm instead of the wide table
function CommuteCards({ rows, fastest, cheapest }) {
  return (
    <div className="space-y-4 lg:hidden">
      {rows.map((row) => (
        <article key={row.dorm._id} className="rounded-xl border border-neutral-200 bg-white p-5">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 className="font-bold">{row.dorm.title}</h2>
              <p className="text-sm text-neutral-500">{t(row.dorm.location.city)}</p>
            </div>
            <p className="shrink-0 font-semibold">{t('{0} km', [row.distanceKm])}</p>
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-3">
            {row.options.map((option) => (
              <li key={option.mode.value} className="rounded-lg border border-neutral-200 p-2">
                <p className="px-2 pt-1 text-xs font-semibold text-neutral-500">{option.mode.label}</p>
                <CommuteOption option={option} fastest={fastest} cheapest={cheapest} />
              </li>
            ))}
          </ul>

          <p className="mt-4 text-sm text-neutral-600">
            {t('Best option:')} <strong className="text-black">{row.bestOption.mode.label} · {formatPrice(row.bestOption.monthlyCost)}</strong>
          </p>
        </article>
      ))}
    </div>
  )
}

export default CommuteCards
