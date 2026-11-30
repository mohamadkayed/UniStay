import { useState } from 'react'
import { addCostShares, calculateCostTotals, calculateMonthlyTotal, toAmount } from '../../utils/calculateCost'
import { COST_FIELDS } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'
import CostBreakdown from './CostBreakdown'
import CostInputs from './CostInputs'
import { t } from '../../utils/i18n'

// Maps the name of a dorm's extra cost to the matching form field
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
  // useState(() => ...) runs makeForm only once, on the first render
  const [form, setForm] = useState(() => makeForm(dorm))

  // Typed text becomes numbers here; a percent share is added to each line
  const lines = addCostShares(COST_FIELDS.map((field) => ({ name: field.label, amount: toAmount(form[field.name]) })))
  const totals = calculateCostTotals({ costs: lines }) // { monthly, semester, year }

  return (
    <>
      {/* onChange merges the changed fields into the form, keeping the others */}
      <div className="mt-8 grid items-start gap-8 lg:grid-cols-[1fr_400px]">
        <CostInputs form={form} onChange={(changes) => setForm({ ...form, ...changes })} isFromDorm={Boolean(dorm)} />
        <CostBreakdown lines={lines} totals={totals} rent={toAmount(form.rent)} deposit={toAmount(form.deposit)} />
      </div>

      {/* On phones the breakdown is below the inputs, so this bar keeps the total visible while typing */}
      <div className={[
        'sticky',              // Stick to the edge while scrolling
        'bottom-0',            // Distance from the bottom: 0rem
        'z-30',                // Stacking order 30, higher goes on top
        '-mx-4',               // Pull the sides out by 1rem
        'mt-6',                // Space outside, top: 1.5rem
        'flex',                // Flexbox layout
        'items-center',        // Center the children vertically
        'justify-between',     // Push the children to the edges
        'border-t',            // 1px border at the top
        'border-neutral-200',  // Very light gray border
        'bg-white',            // White background
        'px-4',                // Space inside, left and right: 1rem
        'py-3',                // Space inside, top and bottom: 0.75rem
        'font-semibold',       // Semi-bold text
        'sm:-mx-6',            // Pull the sides out by 1.5rem
        'sm:px-6',             // From 640px wide: space inside, left and right: 1.5rem
        'lg:hidden',           // Hide it
      ].join(' ')}>
        <span className="text-sm">{t('Total per month')}</span>
        <span className="text-xl font-extrabold">{formatPrice(totals.monthly)}</span>
      </div>
    </>
  )
}

export default CostWorkspace
