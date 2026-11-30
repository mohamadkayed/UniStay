import { Phone } from 'lucide-react'
import { t } from '../../../utils/i18n'

// After a request is accepted, each side sees the other's phone. children: anything extra (e.g. "Write a review").
function PhoneBar({ label, phone, children }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-4">
      {phone ? (
        <a href={`tel:${phone}`} className="flex items-center gap-2 rounded-lg text-sm font-semibold hover:underline">
          <Phone size={16} aria-hidden="true" />
          {label}: {phone}
        </a>
      ) : (
        <p className="text-sm text-neutral-500">{t('{0}: not added yet', [label])}</p>
      )}
      {children}
    </div>
  )
}

export default PhoneBar
