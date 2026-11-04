import { useState } from 'react'
import { addCostShares, calculateCostTotals, calculateMonthlyTotal, toAmount } from '../../utils/calculateCost'
import { COST_FIELDS } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'
import CostBreakdown from './CostBreakdown'
import CostInputs from './CostInputs'

const NAMED_EXTRA_COSTS = { Generator: 'generator', Electricity: 'electricity', Water: 'water', Internet: 'internet' }

// The starting values of the form: empty, or filled from the dorm. Inputs hold text, so numbers become text.
function makeForm(dorm) {
  const extraCosts = dorm?.extraCosts || []
  const form = {
    rent: dorm ? String(dorm.rent) : '',
    generator: '',
    electricity: '',
    water: '',
    internet: '',
    transport: '',
    food: '',
    other: '',
    deposit: dorm ? String(dorm.deposit) : '',
    transportMode: '',
    distanceKm: '',
  }
  extraCosts.forEach((cost) => {
    if (NAMED_EXTRA_COSTS[cost.name]) form[NAMED_EXTRA_COSTS[cost.name]] = String(cost.amount)
  })
  // Any other extra cost of the dorm goes into "Other", so the total stays complete
  const otherCosts = extraCosts.filter((cost) => !NAMED_EXTRA_COSTS[cost.name])
  if (otherCosts.length > 0) form.other = String(calculateMonthlyTotal({ costs: otherCosts }))
  return form
}

// Holds the form. Everything in the breakdown is calculated from it on each render, so it updates as you type.
function CostWorkspace({ dorm }) {
  const [form, setForm] = useState(() => makeForm(dorm))

  const lines = addCostShares(COST_FIELDS.map((field) => ({ name: field.label, amount: toAmount(form[field.name]) })))
  const totals = calculateCostTotals({ costs: lines })

  return (
    <>
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <CostInputs form={form} onChange={(changes) => setForm({ ...form, ...changes })} isFromDorm={Boolean(dorm)} />
        <CostBreakdown lines={lines} totals={totals} rent={toAmount(form.rent)} deposit={toAmount(form.deposit)} />
      </div>

      {/* On phones the breakdown is below the inputs, so this bar keeps the total visible while typing */}
      <div className="sticky bottom-0 z-30 -mx-4 mt-6 flex items-center justify-between border-t border-neutral-200 bg-white px-4 py-3 font-semibold sm:-mx-6 sm:px-6 lg:hidden">
        <span className="text-sm">Total per month</span>
        <span className="text-xl font-extrabold">{formatPrice(totals.monthly)}</span>
      </div>
    </>
  )
}

export default CostWorkspace
