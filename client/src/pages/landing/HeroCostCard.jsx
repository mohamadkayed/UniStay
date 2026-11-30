import { Link } from 'react-router-dom'
import { Star } from 'lucide-react'
import useFetch from '../../hooks/useFetch'
import { getDorms } from '../../services/dormService'
import { calculateMonthlyTotal } from '../../utils/calculateCost'
import { formatPrice } from '../../utils/formatPrice'
import { AMENITIES } from '../../utils/constants'
import dormPlaceholder from '../../assets/images/placeholders/dorm-placeholder.jpg'
import { t } from '../../utils/i18n'

const LABEL_CLASSES = 'font-mono text-[11px] uppercase tracking-wider text-neutral-400'
const AMENITIES_SHOWN = 3

// A real dorm from the database, to show the true cost idea right on the home page.
// Like FeaturedDorms, the card simply hides while loading or if the server can't be reached.
function HeroCostCard() {
  const { data: result } = useFetch(() => getDorms({ sort: 'price_asc', limit: 1 }), [])
  const dorm = result?.dorms?.[0]
  if (!dorm) return null

  const costs = dorm.extraCosts || []
  const monthlyTotal = calculateMonthlyTotal({ rent: dorm.rent, costs })
  const amenityLabels = (dorm.amenities || [])
    .slice(0, AMENITIES_SHOWN)
    .map((value) => AMENITIES.find((amenity) => amenity.value === value)?.label || value)

  return (
    <section aria-label={t('True cost example')} className={[
      'mt-16',               // Space outside, top: 4rem
      'flex',                // Flexbox layout
      'w-full',              // Full width
      'max-w-[960px]',       // Never wider than 960px
      'flex-wrap',           // Let children wrap to the next line
      'overflow-hidden',     // Hide whatever sticks out
      'rounded-[20px]',      // Rounded corners, 20px
      'border',              // 1px border on all sides
      'border-neutral-800',  // Dark gray border
      'bg-neutral-900',      // Almost black background
      'text-start',           // Align the text to the left
    ].join(' ')}>
      <div className={[
        'flex',                // Flexbox layout
        'min-w-0',             // Allow it to shrink below its content width
        'flex-[1_1_280px]',    // Grow and shrink, starting from 280px
        'flex-col',            // Stack the children from top to bottom
        'gap-4',               // Space between the children: 1rem
        'border-b',            // 1px border at the bottom
        'border-neutral-800',  // Dark gray border
        'p-7',                 // Space inside, all sides: 1.75rem
        'sm:border-e',         // From 640px wide: 1px border on the right
      ].join(' ')}>
        <p className={LABEL_CLASSES}>{t('Example listing')}</p>
        <img src={dorm.photos?.[0]?.url || dormPlaceholder} alt={dorm.title} className="h-[150px] w-full rounded-xl object-cover" />
        <div className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="min-w-0 text-lg font-bold tracking-tight">
              <Link to={`/dorms/${dorm._id}`} className="rounded text-white hover:underline focus:outline-none focus-visible:ring-2 focus-visible:ring-white">
                {dorm.title}
              </Link>
            </h2>
            {dorm.ratingAvg && (
              <span className="inline-flex shrink-0 items-center gap-1 text-[13px] font-semibold">
                <Star size={12} fill="currentColor" aria-hidden="true" />
                {dorm.ratingAvg}
              </span>
            )}
          </div>
          <p className="text-sm text-neutral-400">{dorm.location?.address}, {t(dorm.location?.city)}</p>
        </div>
        {amenityLabels.length > 0 && (
          <ul className="flex flex-wrap gap-1.5 text-xs font-medium text-neutral-300">
            {amenityLabels.map((label) => (
              <li key={label} className="rounded-full border border-neutral-800 px-2.5 py-1">{label}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="flex min-w-0 flex-[1.4_1_340px] flex-col p-7">
        <div className={`mb-2 flex items-center justify-between gap-3 ${LABEL_CLASSES}`}>
          <span>{t('True cost')}</span>
          <span>{t('Per month')}</span>
        </div>
        <dl className="flex flex-col text-[15px]">
          <div className="flex justify-between gap-4 border-b border-neutral-800 py-3">
            <dt className="text-neutral-400">{t('Rent')}</dt>
            <dd className="font-mono font-medium">{formatPrice(dorm.rent)}</dd>
          </div>
          {costs.map((cost) => (
            <div key={cost.name} className="flex justify-between gap-4 border-b border-neutral-800 py-3 last:border-b-0">
              <dt className="text-neutral-400">{t(cost.name)}</dt>
              <dd className="font-mono font-medium">{formatPrice(cost.amount)}</dd>
            </div>
          ))}
        </dl>
        <div className={[
          'mt-3',              // Space outside, top: 0.75rem
          'flex',              // Flexbox layout
          'flex-wrap',         // Let children wrap to the next line
          'items-center',      // Center the children vertically
          'justify-between',   // Push the children to the edges
          'gap-x-4',           // Space between the children, sideways: 1rem
          'gap-y-2',           // Space between the children, up and down: 0.5rem
          'rounded-[14px]',    // Rounded corners, 14px
          'bg-white',          // White background
          'px-5',              // Space inside, left and right: 1.25rem
          'py-4',              // Space inside, top and bottom: 1rem
          'text-neutral-950',  // Black text
        ].join(' ')}>
          <div className="flex flex-col gap-0.5">
            <span className="text-[15px] font-bold">{t('True monthly cost')}</span>
            <span className="text-[13px] text-neutral-600">{t('{0} on top of the rent', [formatPrice(monthlyTotal - dorm.rent)])}</span>
          </div>
          <span className="text-[32px] font-extrabold tracking-tight">{formatPrice(monthlyTotal)}</span>
        </div>
      </div>
    </section>
  )
}

export default HeroCostCard
