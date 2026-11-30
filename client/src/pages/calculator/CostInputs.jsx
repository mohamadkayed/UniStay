import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import { calculateTransportCost, ONE_WAY_TRIPS_PER_MONTH, toAmount } from '../../utils/calculateCost'
import { COST_FIELDS, TRANSPORT_MODES } from '../../utils/constants'
import { t } from '../../utils/i18n'

// Left side of the calculator: the inputs. The parent owns the values (props: form + onChange).
function CostInputs({ form, onChange, isFromDorm }) {
  // Choosing a mode or a distance fills the Transport field. The student can still type over it.
  const handleTransportHelper = (changes) => {
    const helper = { transportMode: form.transportMode, distanceKm: form.distanceKm, ...changes }
    const mode = TRANSPORT_MODES.find((item) => item.value === helper.transportMode)
    onChange(mode ? { ...helper, transport: String(calculateTransportCost(mode, toAmount(helper.distanceKm))) } : helper)
  }

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      <h2 className="text-xl font-bold">{t('Monthly costs')}</h2>
      <p className="mt-1 text-sm text-neutral-500">{isFromDorm ? t('Filled from the listing. Edit any value.') : t('Type your costs in dollars.')}</p>

      {/* One input for each cost in COST_FIELDS (rent, generator, electricity...) */}
      <div className="mt-5 grid gap-5 sm:grid-cols-2">
        {COST_FIELDS.map((field) => (
          <Input key={field.name} id={`cost-${field.name}`} label={t('{0} ($ / month)', [field.label])} type="number" min="0" placeholder="0"
            value={form[field.name]} onChange={(event) => onChange({ [field.name]: event.target.value })} />
        ))}
      </div>

      <div className="mt-5 rounded-lg bg-neutral-50 p-4">
        <h3 className="text-sm font-semibold">{t('Estimate my transport')}</h3>
        <div className="mt-3 grid gap-4 sm:grid-cols-2">
          <Select id="transportMode" label={t('How do you go to campus?')} options={TRANSPORT_MODES}
            value={form.transportMode} onChange={(event) => handleTransportHelper({ transportMode: event.target.value })} />
          <Input id="distanceKm" label={t('Distance (km, one way)')} type="number" min="0" placeholder="0"
            value={form.distanceKm} onChange={(event) => handleTransportHelper({ distanceKm: event.target.value })} />
        </div>
        <p className="mt-3 text-xs text-neutral-500">
         {t('A rough estimate for {0} one-way trips a month (5 days a week).', [ONE_WAY_TRIPS_PER_MONTH])}
        </p>
      </div>

      <Input id="cost-deposit" label={t('Deposit ($, paid once)')} type="number" min="0" placeholder="0" className="mt-5 sm:w-1/2 sm:pe-2.5"
        value={form.deposit} onChange={(event) => onChange({ deposit: event.target.value })} />
    </section>
  )
}

export default CostInputs
