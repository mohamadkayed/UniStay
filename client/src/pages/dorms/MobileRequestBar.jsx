import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { ROLES } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'

const buttonClasses = 'shrink-0 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-neutral-800'

// Price + "Send request" stuck to the bottom of the screen on phones (hidden on large screens)
function MobileRequestBar({ rent, monthlyTotal }) {
  const { user } = useAuth()

  return (
    <div className="sticky bottom-0 z-30 -mx-4 flex items-center justify-between gap-3 border-t border-neutral-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:hidden">
      <div>
        <p className="font-extrabold">{formatPrice(rent)}<span className="text-sm font-normal text-neutral-500"> / month</span></p>
        <p className="text-xs text-neutral-500">≈ {formatPrice(monthlyTotal)} all-in</p>
      </div>
      {/* The link jumps down to the request form on this page */}
      {!user && <Link to="/login" className={buttonClasses}>Log in to contact</Link>}
      {user?.role === ROLES.STUDENT && <a href="#request-form" className={buttonClasses}>Send request</a>}
    </div>
  )
}

export default MobileRequestBar
