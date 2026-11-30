import { EyeOff, TriangleAlert } from 'lucide-react'
import { t } from '../../../utils/i18n'

// The two freshness rules, read-only. The numbers come from the server (utils/freshness.js), so they can't disagree.
// rules: { staleDays, hideDays }
function FreshnessRules({ rules }) {
  return (
    <section aria-labelledby="freshness-rules" className="rounded-xl border border-neutral-200 bg-white p-5">
      <h2 id="freshness-rules" className="font-bold">{t('Freshness rules')}</h2>
      <p className="mt-1 text-sm text-neutral-600">{t('They run by themselves. When the owner confirms availability, the listing is fresh again.')}</p>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        <li className="flex items-start gap-3 rounded-lg bg-amber-50 p-3 text-sm">
          <TriangleAlert size={18} className="mt-0.5 shrink-0 text-amber-700" aria-hidden="true" />
          <span><span className="font-semibold">{t('After {0} days', [rules.staleDays])}</span> {t('without confirming: students see a warning, and the owner gets a reminder.')}</span>
        </li>
        <li className="flex items-start gap-3 rounded-lg bg-red-50 p-3 text-sm">
          <EyeOff size={18} className="mt-0.5 shrink-0 text-red-700" aria-hidden="true" />
          <span><span className="font-semibold">{t('After {0} days:', [rules.hideDays])}</span> {t('hidden from search until the owner confirms again.')}</span>
        </li>
      </ul>
    </section>
  )
}

export default FreshnessRules
