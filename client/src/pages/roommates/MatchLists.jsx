import { Check, Minus } from 'lucide-react'
import { t } from '../../utils/i18n'

// The two lists come from calculateMatchScore in utils/matchScore.js
function MatchLists({ matches, differences }) {
  return (
    <section className={[
      'grid',                // Grid layout
      'gap-6',               // Space between the children: 1.5rem
      'rounded-xl',          // Larger rounded corners
      'border',              // 1px border on all sides
      'border-neutral-200',  // Very light gray border
      'bg-white',            // White background
      'p-5',                 // Space inside, all sides: 1.25rem
      'sm:grid-cols-2',      // Two equal columns
      'sm:p-6',              // Space inside, all sides: 1.5rem
    ].join(' ')}>
      {/* Left: what we share. Right: where we differ. Each shows a message if its list is empty. */}
      <div>
        <h2 className="text-xl font-bold">{t('You both…')}</h2>
        {matches.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">{t('Nothing in common yet.')}</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {matches.map((match) => (
              <li key={match} className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{match}</li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold">{t('Differences')}</h2>
        {differences.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">{t('No differences found.')}</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-neutral-700">
            {differences.map((difference) => (
              <li key={difference} className="flex items-start gap-2"><Minus size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{difference}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default MatchLists
