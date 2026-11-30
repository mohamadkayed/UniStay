import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { DASHBOARD_PATHS } from '../utils/constants'
import logo from '../assets/logo/unistay-logo-black.svg'
import LanguageSwitch from '../components/common/LanguageSwitch'
import NotificationBell from './NotificationBell'
import { t } from '../utils/i18n'

const navLinks = [
  { label: t('Find dorms'), to: '/search' },
  { label: t('Cost calculator'), to: '/calculator' },
  // Opens the sign-up form, so only visitors see it: a logged-in user already has an account
  { label: t('For owners'), to: '/register?role=owner', guestOnly: true },
]

const linkClasses = 'rounded-lg px-3 py-2 text-start text-sm font-medium text-neutral-600 hover:text-black'
const blackButtonClasses = 'rounded-lg bg-black px-4 py-2 text-center text-sm font-semibold text-white hover:bg-neutral-800'

function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)
  const visibleLinks = user ? navLinks.filter((link) => !link.guestOnly) : navLinks

  const handleLogout = () => {
    logout()
    closeMenu()
    navigate('/')
  }

  // Right side of the navbar: changes when the user is logged in
  const accountLinks = user ? (
    <>
      <button type="button" onClick={handleLogout} className={linkClasses}>
       {t('Log out')}
      </button>
      <Link to={DASHBOARD_PATHS[user.role]} onClick={closeMenu} className={`md:ms-2 ${blackButtonClasses}`}>
       {t('Dashboard')}
      </Link>
    </>
  ) : (
    <>
      <NavLink to="/login" onClick={closeMenu} className={linkClasses}>
       {t('Log in')}
      </NavLink>
      <Link to="/register" onClick={closeMenu} className={`md:ms-2 ${blackButtonClasses}`}>
       {t('Sign up')}
      </Link>
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      {/* On desktop, 3 columns: logo, links in the middle, account on the right. The two outer columns are equal, so the middle one is truly centered. */}
      <nav className={[
        'mx-auto',                      // Center it horizontally
        'flex',                         // Flexbox layout
        'h-16',                         // Height: 4rem
        'max-w-6xl',                    // Never wider than 72rem
        'items-center',                 // Center the children vertically
        'justify-between',              // Push the children to the edges
        'px-4',                         // Space inside, left and right: 1rem
        'sm:px-6',                      // From 640px wide: space inside, left and right: 1.5rem
        'md:grid',                      // Grid layout
        'md:grid-cols-[1fr_auto_1fr]',  // Three columns: equal sides, content-sized middle
      ].join(' ')}>
        <Link to="/" className="justify-self-start rounded-lg">
          <img src={logo} alt={t('UniStay')} className="h-8 w-auto" />
        </Link>

        {/* Desktop links */}
        <div className="hidden items-center gap-1 md:flex">
          {visibleLinks.map((link) => (
            <NavLink key={link.to} to={link.to} className={linkClasses}>
              {link.label}
            </NavLink>
          ))}
        </div>

        <div className="flex items-center justify-end gap-1">
          {/* Desktop account links */}
          <div className="hidden items-center gap-1 md:flex">{accountLinks}</div>

          <LanguageSwitch />

          {/* The bell stays visible on phones too, next to the menu button */}
          {user && <NotificationBell />}

          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? t('Close menu') : t('Open menu')}
            aria-expanded={isMenuOpen}
            className="rounded-lg p-2 text-neutral-900 hover:bg-neutral-100 md:hidden"
          >
            {isMenuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {isMenuOpen && (
        <div className="flex flex-col gap-1 border-t border-neutral-200 px-4 py-3 md:hidden">
          {visibleLinks.map((link) => (
            <NavLink key={link.to} to={link.to} onClick={closeMenu} className={linkClasses}>
              {link.label}
            </NavLink>
          ))}
          {accountLinks}
        </div>
      )}
    </header>
  )
}

export default Navbar
