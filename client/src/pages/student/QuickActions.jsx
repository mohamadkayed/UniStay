import { Link } from 'react-router-dom'
import { Calculator, Search, Users } from 'lucide-react'
import { t } from '../../utils/i18n'

const actions = [
  { label: t('Search dorms'), to: '/search', Icon: Search },
  { label: t('Cost calculator'), to: '/calculator', Icon: Calculator },
  { label: t('Find a roommate'), to: '/roommates', Icon: Users },
]

function QuickActions() {
  return (
    <section>
      <h2 className="text-xl font-bold">{t('Quick actions')}</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className={[
              'flex',                  // Flexbox layout
              'items-center',          // Center the children vertically
              'gap-3',                 // Space between the children: 0.75rem
              'rounded-xl',            // Larger rounded corners
              'border',                // 1px border on all sides
              'border-neutral-200',    // Very light gray border
              'bg-white',              // White background
              'p-4',                   // Space inside, all sides: 1rem
              'text-sm',               // Small text
              'font-semibold',         // Semi-bold text
              'hover:bg-neutral-100',  // On hover: light gray background
            ].join(' ')}
          >
            <action.Icon size={18} aria-hidden="true" />
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  )
}

export default QuickActions
