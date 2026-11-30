import { Link } from 'react-router-dom'
import { STUDY_YEARS } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { getInitials } from '../../utils/getInitials'
import { t } from '../../utils/i18n'

const TOP_TRAITS = 2

// matches come strongest first, so the first two are the top traits. Only the first name is shown, for privacy.
function RoommateCard({ roommate, universityName, score, matches }) {
  const { budget, moveInDate } = roommate.roommateProfile
  const year = STUDY_YEARS.find((item) => item.value === String(roommate.year))

  return (
    <article className={[
      'relative',            // Position relative to itself, so children can be placed inside
      'flex',                // Flexbox layout
      'flex-col',            // Stack the children from top to bottom
      'gap-4',               // Space between the children: 1rem
      'rounded-xl',          // Larger rounded corners
      'border',              // 1px border on all sides
      'border-neutral-200',  // Very light gray border
      'bg-white',            // White background
      'p-5',                 // Space inside, all sides: 1.25rem
      'transition-shadow',   // Animate shadow changes
      'hover:shadow-md',     // On hover: medium shadow
    ].join(' ')}>
      <div className="flex items-center gap-3">
        <span className={[
          'flex',            // Flexbox layout
          'h-14',            // Height: 3.5rem
          'w-14',            // Width: 3.5rem
          'shrink-0',        // Never shrink
          'items-center',    // Center the children vertically
          'justify-center',  // Center the children horizontally
          'rounded-xl',      // Larger rounded corners
          'bg-neutral-100',  // Light gray background
          'text-lg',         // Large text
          'font-bold',       // Bold text
        ].join(' ')} aria-hidden="true">
          {getInitials(roommate.fullName)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold">
            {/* after:inset-0 stretches the link over the whole card */}
            <Link to={`/roommates/${roommate._id}`} className="after:absolute after:inset-0 hover:underline">{roommate.fullName.split(' ')[0]}</Link>
          </h2>
          <p className="text-sm text-neutral-500">{universityName}</p>
        </div>
        <span className="shrink-0 rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">{t('{0}% match', [score])}</span>
      </div>

      <p className="text-sm text-neutral-700">{roommate.major} · {year?.label || t('Year {0}', [roommate.year])}</p>

      {matches.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {matches.slice(0, TOP_TRAITS).map((trait) => (
            <li key={trait} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700">{trait}</li>
          ))}
        </ul>
      )}

      <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-neutral-100 pt-4 text-sm">
        <div>
          <dt className="text-xs font-medium text-neutral-500">{t('Budget')}</dt>
          <dd className="font-semibold">{t('{0} / month', [formatPrice(budget)])}</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-neutral-500">{t('Move-in date')}</dt>
          <dd className="font-semibold">{formatShortDate(moveInDate)}</dd>
        </div>
      </dl>
    </article>
  )
}

export default RoommateCard
