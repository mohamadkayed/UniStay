import Input from '../../../components/ui/Input'
import { calculateMonthlyTotal, toAmount } from '../../../utils/calculateCost'
import { LISTING_COST_FIELDS } from '../../../utils/constants'
import { formatPrice } from '../../../utils/formatPrice'
import { t } from '../../../utils/i18n'

// Step 4: the monthly costs on top of the rent. This is what makes UniStay different: students see the true total.
function StepExtraCosts({ form, errors, updateForm }) {
  const handleCostChange = (event) => {
    updateForm({ costs: { ...form.costs, [event.target.name]: event.target.value } })
  }

  // The same calculation every page uses (utils/calculateCost.js). Empty fields count as 0.
  const costs = LISTING_COST_FIELDS.map((field) => ({ name: field.name, amount: toAmount(form.costs[field.key]) }))
  const total = calculateMonthlyTotal({ rent: toAmount(form.rent), costs })

  return (
    <div className="space-y-5">
      <p className="text-sm text-neutral-600">{t('Monthly averages. Leave a field empty if it is included in the rent.')}</p>
      <div className="grid gap-5 sm:grid-cols-2">
        {LISTING_COST_FIELDS.map((field) => (
          <Input key={field.key} id={field.key} name={field.key} label={field.label} type="number" min={0} prefix="$"
            value={form.costs[field.key]} onChange={handleCostChange} error={errors[field.key]} />
        ))}
      </div>

      {/* aria-live: screen readers hear the new total when it changes */}
      <div aria-live="polite" className="rounded-xl bg-black p-5 text-white">
        <p className="text-sm text-neutral-300">{t('Students will see')}</p>
        <p className="mt-1 text-3xl font-extrabold tracking-tight">≈ {formatPrice(total)}<span className="text-base font-semibold text-neutral-300"> {t('/ month all-in')}</span></p>
        <p className="mt-1 text-sm text-neutral-300">{t('Rent {0} + extras {1}', [formatPrice(toAmount(form.rent)), formatPrice(total - toAmount(form.rent))])}</p>
      </div>
    </div>
  )
}

export default StepExtraCosts
