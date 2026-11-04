import { useState } from 'react'
import { calculateCostTotals } from '../../utils/calculateCost'
import { formatPrice } from '../../utils/formatPrice'

// The true cost of living here: rent + every extra cost (+ transport the student types in)
function DormCostBox({ dorm }) {
  const [transportCost, setTransportCost] = useState('')

  // An empty or negative transport cost counts as 0
  const transportAmount = Math.max(0, Number(transportCost) || 0)
  const totals = calculateCostTotals({ rent: dorm.rent, costs: dorm.extraCosts, transportCost: transportAmount })

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <p>
        <span className="text-3xl font-extrabold tracking-tight">{formatPrice(dorm.rent)}</span>
        <span className="text-neutral-500"> / month rent</span>
      </p>

      <h2 className="mt-5 font-bold">True monthly cost</h2>
      <ul className="mt-3 divide-y divide-neutral-100 text-sm">
        <li className="flex justify-between py-2">
          <span className="text-neutral-600">Rent</span>
          <span className="font-semibold">{formatPrice(dorm.rent)}</span>
        </li>
        {dorm.extraCosts.map((cost) => (
          <li key={cost.name} className="flex justify-between py-2">
            <span className="text-neutral-600">{cost.name}</span>
            <span className="font-semibold">{formatPrice(cost.amount)}</span>
          </li>
        ))}
        <li className="flex items-center justify-between gap-3 py-2">
          <label htmlFor="transportCost" className="text-neutral-600">Transport per month</label>
          <span className="flex items-center gap-1">
            <span className="text-neutral-500">$</span>
            <input
              id="transportCost"
              type="number"
              min="0"
              placeholder="0"
              value={transportCost}
              onChange={(event) => setTransportCost(event.target.value)}
              className="w-20 rounded-lg border border-neutral-300 px-2 py-1 text-right font-semibold focus:outline-none focus:ring-2 focus:ring-black"
            />
          </span>
        </li>
      </ul>

      <div className="mt-2 flex items-baseline justify-between border-t-2 border-black pt-3">
        <span className="font-bold">Total per month</span>
        {/* aria-live: screen readers hear the new total when transport changes */}
        <span className="text-2xl font-extrabold tracking-tight" aria-live="polite">{formatPrice(totals.monthly)}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-neutral-50 p-3">
          <p className="text-neutral-500">Per semester (4 months)</p>
          <p className="mt-1 text-lg font-bold">{formatPrice(totals.semester)}</p>
        </div>
        <div className="rounded-lg bg-neutral-50 p-3">
          <p className="text-neutral-500">Per year (12 months)</p>
          <p className="mt-1 text-lg font-bold">{formatPrice(totals.year)}</p>
        </div>
      </div>

      <p className="mt-4 text-sm text-neutral-600">
        Plus a one-time deposit of <strong className="text-black">{formatPrice(dorm.deposit)}</strong>.
      </p>
    </section>
  )
}

export default DormCostBox
