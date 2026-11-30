import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import LanguageSwitch from '../components/common/LanguageSwitch'
import useAdminBadges from '../hooks/useAdminBadges'
import useAuth from '../hooks/useAuth'
import useUnreadCount from '../hooks/useUnreadCount'
import { DASHBOARD_PATHS } from '../utils/constants'
import { SIDEBAR_LINKS } from './sidebarLinks'
import logo from '../assets/logo/unistay-logo-black.svg'
import { t } from '../utils/i18n'

const linkClasses = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-black text-white' : 'text-neutral-600 hover:bg-neutral-100 hover:text-black'
  }`

// Desktop: a fixed column. Phones: a top bar with a menu button that opens the same links as a drawer.
// Logging out here needs no navigate(): once user is null, ProtectedRoute sends us to /login
function Sidebar() {
  const { user, logout } = useAuth()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)
  // The same unread number as the bell on public pages, so dashboards show new notifications too
  const unreadCount = useUnreadCount()
  const adminBadges = useAdminBadges()
  // A number next to a link, by the link's path: unread notifications, and the admin's queues
  const badges = { '/notifications': unreadCount, ...adminBadges }

  const closeDrawer = () => setIsDrawerOpen(false)
  const links = [{ label: t('Dashboard'), to: DASHBOARD_PATHS[user.role], Icon: LayoutDashboard }, ...SIDEBAR_LINKS[user.role]]

  return (
    <>
      <div className={[
        'flex',                // Flexbox layout
        'h-16',                // Height: 4rem
        'items-center',        // Center the children vertically
        'justify-between',     // Push the children to the edges
        'border-b',            // 1px border at the bottom
        'border-neutral-200',  // Very light gray border
        'bg-white',            // White background
        'px-4',                // Space inside, left and right: 1rem
        'md:hidden',           // Hide it
      ].join(' ')}>
        <Link to="/" className="rounded-lg">
          <img src={logo} alt={t('UniStay home')} className="h-8 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label={unreadCount > 0 ? t('Open menu, {0} unread notifications', [unreadCount]) : t('Open menu')}
          aria-expanded={isDrawerOpen}
          className="relative rounded-lg p-2 text-neutral-900 hover:bg-neutral-100"
        >
          <Menu size={22} aria-hidden="true" />
          {/* Phones: a dot on the menu button says "something new is inside" */}
          {unreadCount > 0 && <span className="absolute end-1 top-1 h-2.5 w-2.5 rounded-full bg-black ring-2 ring-white" aria-hidden="true" />}
        </button>
      </div>

      {/* Dark background behind the open drawer: clicking it closes the drawer */}
      {isDrawerOpen && (
        <button type="button" onClick={closeDrawer} aria-label={t('Close menu')} className="fixed inset-0 z-40 bg-black/50 md:hidden" />
      )}

      {/* "invisible" also stops the keyboard from reaching the links while the drawer is closed */}
      <aside
        className={`fixed inset-y-0 start-0 z-50 flex w-72 flex-col gap-6 bg-white p-5 transition-transform md:visible md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:translate-x-0 md:border-e md:border-neutral-200 ${
          isDrawerOpen ? 'translate-x-0' : 'invisible -translate-x-full rtl:translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <Link to="/" className="rounded-lg">
            <img src={logo} alt={t('UniStay home')} className="h-8 w-auto" />
          </Link>
          <button type="button" onClick={closeDrawer} aria-label={t('Close menu')} className="rounded-lg p-2 hover:bg-neutral-100 md:hidden">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end={!link.matchChildren} onClick={closeDrawer} className={linkClasses}>
              <link.Icon size={18} aria-hidden="true" />
              {link.label}
              {/* The badge number. ml-auto pushes it to the right edge. */}
              {badges[link.to] > 0 && (
                <span className="ms-auto rounded-full bg-black px-2 text-xs font-bold text-white ring-1 ring-white">
                  {badges[link.to] > 9 ? '9+' : badges[link.to]}<span className="sr-only"> {link.badgeLabel}</span>
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <LanguageSwitch className="self-start" />

        <div className="flex items-center justify-between gap-3 border-t border-neutral-200 pt-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.fullName}</p>
            <p className="text-xs capitalize text-neutral-500">{t(user.role)}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className={[
              'flex',                      // Flexbox layout
              'items-center',              // Center the children vertically
              'gap-2',                     // Space between the children: 0.5rem
              'rounded-lg',                // Rounded corners
              'px-3',                      // Space inside, left and right: 0.75rem
              'py-2',                      // Space inside, top and bottom: 0.5rem
              'text-sm',                   // Small text
              'font-medium',               // Medium-weight text
              'text-neutral-600',          // Medium-dark gray text
              'hover:bg-neutral-100',      // On hover: light gray background
              'hover:text-black',          // On hover: black text
              'focus:outline-none',        // Remove the default outline
              'focus-visible:ring-2',      // When focused by keyboard: 2px ring around it
              'focus-visible:ring-black',  // When focused by keyboard: black ring
            ].join(' ')}
          >
            <LogOut size={16} aria-hidden="true" className="rtl:-scale-x-100" />
           {t('Log out')}
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
