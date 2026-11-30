import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import useAuth from '../../hooks/useAuth'
import { ROLES } from '../../utils/constants'
import { t } from '../../utils/i18n'

// Visitors: sign up as an owner. A logged-in owner: add a listing. Students and admins: nothing to show.
function OwnerCta() {
  const { user } = useAuth()
  if (user && user.role !== ROLES.OWNER) return null
  const isOwner = user?.role === ROLES.OWNER

  return (
    <section className="mx-auto max-w-6xl px-4 pb-16 sm:px-6 sm:pb-20">
      <div className={[
        'flex',                // Flexbox layout
        'flex-col',            // Stack the children from top to bottom
        'gap-8',               // Space between the children: 2rem
        'rounded-2xl',         // Very rounded corners
        'bg-black',            // Black background
        'p-8',                 // Space inside, all sides: 2rem
        'text-white',          // White text
        'sm:p-12',             // Space inside, all sides: 3rem
        'md:flex-row',         // Place the children side by side
        'md:items-end',        // From 768px wide: align the children to the bottom
        'md:justify-between',  // From 768px wide: push the children to the edges
      ].join(' ')}>
        <div>
          <p className="text-sm font-semibold uppercase tracking-wide text-neutral-400">{t('For property owners')}</p>
          <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Own a dorm? List it for free')}</h2>
          <p className="mt-3 max-w-lg text-neutral-400">
           {t('Reach students from every university in Lebanon and manage your inquiries in one place.')}
          </p>
        </div>
        <Link
          to={isOwner ? '/owner/listings/new' : '/register?role=owner'}
          className={[
            'inline-flex',           // Flexbox, but sized to its content
            'shrink-0',              // Never shrink
            'items-center',          // Center the children vertically
            'gap-2',                 // Space between the children: 0.5rem
            'self-start',            // Align itself to the start
            'rounded-lg',            // Rounded corners
            'bg-white',              // White background
            'px-5',                  // Space inside, left and right: 1.25rem
            'py-3',                  // Space inside, top and bottom: 0.75rem
            'text-sm',               // Small text
            'font-semibold',         // Semi-bold text
            'text-black',            // Black text
            'hover:bg-neutral-200',  // On hover: very light gray background
            'md:self-auto',          // From 768px wide: align itself like its siblings
          ].join(' ')}
        >
          {isOwner ? t('Add a listing') : t('List your dorm')}
          <ArrowRight size={16} aria-hidden="true" className="rtl:-scale-x-100" />
        </Link>
      </div>
    </section>
  )
}

export default OwnerCta
