import { Link, useLocation } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { POLICY_FOR_GENDER, ROLES } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'
import { t } from '../../utils/i18n'

const buttonClasses = 'shrink-0 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-neutral-800'

// Price + "Send request" stuck to the bottom of the screen on phones (hidden on large screens)
function MobileRequestBar({ rent, monthlyTotal, genderPolicy }) {
  const { user } = useAuth()
  const location = useLocation() // so the login page can bring the student back to this dorm
  const isOtherGender = Boolean(user?.gender) && genderPolicy !== POLICY_FOR_GENDER[user.gender]

  return (
    <div className={[
      'sticky',              // Stick to the edge while scrolling
      'bottom-0',            // Distance from the bottom: 0rem
      'z-30',                // Stacking order 30, higher goes on top
      '-mx-4',               // Pull the sides out by 1rem
      'flex',                // Flexbox layout
      'items-center',        // Center the children vertically
      'justify-between',     // Push the children to the edges
      'gap-3',               // Space between the children: 0.75rem
      'border-t',            // 1px border at the top
      'border-neutral-200',  // Very light gray border
      'bg-white',            // White background
      'px-4',                // Space inside, left and right: 1rem
      'py-3',                // Space inside, top and bottom: 0.75rem
      'sm:-mx-6',            // Pull the sides out by 1.5rem
      'sm:px-6',             // From 640px wide: space inside, left and right: 1.5rem
      'lg:hidden',           // Hide it
    ].join(' ')}>
      <div>
        <p className="font-extrabold">{formatPrice(rent)}<span className="text-sm font-normal text-neutral-500"> {t('/ month')}</span></p>
        <p className="text-xs text-neutral-500">{t('≈ {0} all-in', [formatPrice(monthlyTotal)])}</p>
      </div>
      {/* The link jumps down to the request form on this page */}
      {!user && <Link to="/login" state={{ from: location.pathname }} className={buttonClasses}>{t('Log in to contact')}</Link>}
      {/* A dorm of the other gender jumps to the explanation instead */}
      {user?.role === ROLES.STUDENT && (
        <a href="#request-form" className={buttonClasses}>{isOtherGender ? t('Why can\'t I ask?') : t('Send request')}</a>
      )}
    </div>
  )
}

export default MobileRequestBar
