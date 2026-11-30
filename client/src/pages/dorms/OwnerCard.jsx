import { BadgeCheck, Clock } from 'lucide-react'
import { formatMonthYear } from '../../utils/formatDate'
import { getInitials } from '../../utils/getInitials'
import { t } from '../../utils/i18n'

function OwnerCard({ owner }) {
  return (
    <section className="flex items-start gap-4 rounded-xl border border-neutral-200 bg-white p-5">
      <span className={[
        'flex',            // Flexbox layout
        'h-12',            // Height: 3rem
        'w-12',            // Width: 3rem
        'shrink-0',        // Never shrink
        'items-center',    // Center the children vertically
        'justify-center',  // Center the children horizontally
        'rounded-full',    // Fully round, like a circle or pill
        'bg-neutral-100',  // Light gray background
        'font-bold',       // Bold text
      ].join(' ')} aria-hidden="true">
        {getInitials(owner.fullName)}
      </span>
      <div>
        <p className="font-semibold">{owner.fullName}</p>
        {owner.isVerified ? (
          <p className="flex items-center gap-1 text-sm font-medium text-neutral-700">
            <BadgeCheck size={15} aria-hidden="true" />
           {t('Verified owner')}
          </p>
        ) : (
          <p className="text-sm text-neutral-500">{t('Not verified yet')}</p>
        )}
        {owner.createdAt && <p className="text-sm text-neutral-500">{t('Member since {0}', [formatMonthYear(owner.createdAt)])}</p>}
        {owner.contactHours && (
          <p className="mt-2 flex items-center gap-1 text-sm text-neutral-700">
            <Clock size={15} aria-hidden="true" />
            {owner.contactHours}
          </p>
        )}
        {owner.bio && <p className="mt-2 whitespace-pre-line text-sm text-neutral-700">{owner.bio}</p>}
      </div>
    </section>
  )
}

export default OwnerCard
