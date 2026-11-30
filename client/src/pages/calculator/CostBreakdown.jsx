import { calculateExtraPercent } from '../../utils/calculateCost'
import { formatPrice } from '../../utils/formatPrice'
import { t } from '../../utils/i18n'

// Right side of the calculator: only shows numbers, nothing is stored here
function CostBreakdown({ lines, totals, rent, deposit }) {
  return (
    <aside className="space-y-4 lg:sticky lg:top-24">
      <section className="rounded-xl bg-black p-5 text-white sm:p-6">
        <p className="text-sm font-medium text-neutral-300">{t('Total per month')}</p>
        {/* aria-live: screen readers hear the new total when it changes */}
        <p className="mt-1 text-4xl font-extrabold tracking-tight" aria-live="polite">{formatPrice(totals.monthly)}</p>
        <div className="mt-4 grid grid-cols-2 gap-3 text-sm">
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-neutral-300">{t('Per semester (×4)')}</p>
            <p className="mt-1 text-lg font-bold">{formatPrice(totals.semester)}</p>
          </div>
          <div className="rounded-lg bg-white/10 p-3">
            <p className="text-neutral-300">{t('Per year (×12)')}</p>
            <p className="mt-1 text-lg font-bold">{formatPrice(totals.year)}</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-neutral-300">{t('Plus a one-time deposit of')} <strong className="text-white">{formatPrice(deposit)}</strong>.</p>
      </section>

      {/* Warning box: only shown when the extras make the real cost higher than the rent */}
      {rent > 0 && totals.monthly > rent && (
        <p className="rounded-xl border border-neutral-200 bg-neutral-50 p-4 text-sm text-neutral-700">
          <strong className="text-black">+{calculateExtraPercent(rent, totals.monthly)}%.</strong> {t('The advertised rent is {0}, but you\'ll really pay {1} a month.', [formatPrice(rent), formatPrice(totals.monthly)])}
        </p>
      )}

      <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        <h2 className="font-bold">{t('Where the money goes')}</h2>
        <ul className="mt-4 space-y-3 text-sm">
          {lines.map((line) => (
            <li key={line.name}>
              <div className="flex justify-between gap-3">
                <span className="text-neutral-600">{line.name}</span>
                <span className="font-semibold">{formatPrice(line.amount)} <span className="font-normal text-neutral-500">· {line.percent}%</span></span>
              </div>
              {/* Grey track with a black bar inside: the width is the line's share of the total */}
              <div className="mt-1 h-2 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
                <div className="h-full rounded-full bg-black" style={{ width: `${line.percent}%` }} />
              </div>
            </li>
          ))}
        </ul>
      </section>
    </aside>
  )
}

export default CostBreakdown
