import { Link } from 'react-router-dom'
import useAuth from '../hooks/useAuth'
import logo from '../assets/logo/unistay-logo-black.svg'
import { t } from '../utils/i18n'

function Footer() {
  const { user } = useAuth()
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className={[
        'mx-auto',             // Center it horizontally
        'flex',                // Flexbox layout
        'max-w-6xl',           // Never wider than 72rem
        'flex-col',            // Stack the children from top to bottom
        'gap-4',               // Space between the children: 1rem
        'px-4',                // Space inside, left and right: 1rem
        'py-8',                // Space inside, top and bottom: 2rem
        'sm:flex-row',         // Place the children side by side
        'sm:items-center',     // From 640px wide: center the children vertically
        'sm:justify-between',  // From 640px wide: push the children to the edges
        'sm:px-6',             // From 640px wide: space inside, left and right: 1.5rem
      ].join(' ')}>
        <div>
          <img src={logo} alt={t('UniStay')} className="h-7 w-auto" />
          <p className="mt-2 text-sm text-neutral-500">{t('Smart student housing for Lebanon')}</p>
        </div>
        <div className="flex gap-4 text-sm text-neutral-600">
          <Link to="/search" className="hover:text-black">{t('Find dorms')}</Link>
          <Link to="/calculator" className="hover:text-black">{t('Cost calculator')}</Link>
          {/* Sign-up for owners: only for visitors, a logged-in user already has an account */}
          {!user && <Link to="/register?role=owner" className="hover:text-black">{t('For owners')}</Link>}
        </div>
      </div>
      <p className="border-t border-neutral-100 py-4 text-center text-xs text-neutral-400">
       {t('© {0} UniStay · Lebanon', [new Date().getFullYear()])}
      </p>
    </footer>
  )
}

export default Footer
