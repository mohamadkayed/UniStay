import { useState } from 'react'
import { calculateCostTotals } from '../../utils/calculateCost'
import { formatPrice } from '../../utils/formatPrice'
import { t } from '../../utils/i18n'

// The true cost of living here: rent + every extra cost (+ transport the student types in)
function DormCostBox({ dorm }) {
  const [transportCost, setTransportCost] = useState('')

  // An empty or negative transport cost counts as 0
  const transportAmount = Math.max(0, Number(transportCost) || 0)
  // dorm.rent || 0: a draft may have no rent yet
  const totals = calculateCostTotals({ rent: dorm.rent || 0, costs: dorm.extraCosts, transportCost: transportAmount })

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <p>
        <span className="text-3xl font-extrabold tracking-tight">{formatPrice(dorm.rent || 0)}</span>
        <span className="text-neutral-500"> {t('/ month rent')}</span>
      </p>

      <h2 className="mt-5 font-bold">{t('True monthly cost')}</h2>
      <ul className="mt-3 divide-y divide-neutral-100 text-sm">
        <li className="flex justify-between py-2">
          <span className="text-neutral-600">{t('Rent')}</span>
          <span className="font-semibold">{formatPrice(dorm.rent || 0)}</span>
        </li>
        {dorm.extraCosts.map((cost) => (
          <li key={cost.name} className="flex justify-between py-2">
            <span className="text-neutral-600">{t(cost.name)}</span>
            <span className="font-semibold">{formatPrice(cost.amount)}</span>
          </li>
        ))}
        <li className="flex items-center justify-between gap-3 py-2">
          <label htmlFor="transportCost" className="text-neutral-600">{t('Transport per month')}</label>
          <span className="flex items-center gap-1">
            <span className="text-neutral-500">$</span>
            <input
              id="transportCost"
              type="number"
              min="0"
              placeholder="0"
              value={transportCost}
              onChange={(event) => setTransportCost(event.target.value)}
              className={[
                'w-20',                // Width: 5rem
                'rounded-lg',          // Rounded corners
                'border',              // 1px border on all sides
                'border-neutral-300',  // Light gray border
                'px-2',                // Space inside, left and right: 0.5rem
                'py-1',                // Space inside, top and bottom: 0.25rem
                'text-end',          // Align the text to the right
                'font-semibold',       // Semi-bold text
                'focus:outline-none',  // Remove the default outline
                'focus:ring-2',        // When focused: 2px ring around it
                'focus:ring-black',    // When focused: black ring
              ].join(' ')}
            />
          </span>
        </li>
      </ul>

      <div className="mt-2 flex items-baseline justify-between border-t-2 border-black pt-3">
        <span className="font-bold">{t('Total per month')}</span>
        {/* aria-live: screen readers hear the new total when transport changes */}
        <span className="text-2xl font-extrabold tracking-tight" aria-live="polite">{formatPrice(totals.monthly)}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-neutral-50 p-3">
          <p className="text-neutral-500">{t('Per semester (4 months)')}</p>
          <p className="mt-1 text-lg font-bold">{formatPrice(totals.semester)}</p>
        </div>
        <div className="rounded-lg bg-neutral-50 p-3">
          <p className="text-neutral-500">{t('Per year (12 months)')}</p>
          <p className="mt-1 text-lg font-bold">{formatPrice(totals.year)}</p>
        </div>
      </div>

      {/* No deposit set (possible in a draft): nothing to say */}
      {dorm.deposit > 0 && (
        <p className="mt-4 text-sm text-neutral-600">
         {t('Plus a one-time deposit of')} <strong className="text-black">{formatPrice(dorm.deposit)}</strong>.
        </p>
      )}
    </section>
  )
}

export default DormCostBox
