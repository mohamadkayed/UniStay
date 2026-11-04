import { useState } from 'react'
import { Link, NavLink } from 'react-router-dom'
import { Bell, Bus, Calculator, Heart, LayoutDashboard, LogOut, Menu, MessageSquare, Scale, Search, Sparkles, UserRound, Users, X } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { DASHBOARD_PATHS, ROLES } from '../utils/constants'
import logo from '../assets/logo/unistay-logo-black.svg'

// Extra links per role. More are added as each screen gets built.
const extraLinks = {
  [ROLES.STUDENT]: [
    { label: 'Search dorms', to: '/search', Icon: Search },
    { label: 'Recommendations', to: '/student/recommendations', Icon: Sparkles },
    { label: 'Wishlist', to: '/student/wishlist', Icon: Heart },
    { label: 'Compare', to: '/student/compare', Icon: Scale },
    { label: 'Requests', to: '/student/requests', Icon: MessageSquare },
    { label: 'Roommates', to: '/student/roommates', Icon: Users },
    { label: 'Calculator', to: '/calculator', Icon: Calculator },
    { label: 'Commute', to: '/commute', Icon: Bus },
    { label: 'Notifications', to: '/notifications', Icon: Bell },
    { label: 'Profile', to: '/student/profile', Icon: UserRound },
  ],
  [ROLES.OWNER]: [],
  [ROLES.ADMIN]: [],
}

const linkClasses = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-black text-white' : 'text-neutral-600 hover:bg-neutral-100 hover:text-black'
  }`

// Desktop: a fixed column. Phones: a top bar with a menu button that opens the same links as a drawer.
// Logging out here needs no navigate(): once user is null, ProtectedRoute sends us to /login
function Sidebar() {
  const { user, logout } = useAuth()
  const [isDrawerOpen, setIsDrawerOpen] = useState(false)

  const closeDrawer = () => setIsDrawerOpen(false)
  const links = [{ label: 'Dashboard', to: DASHBOARD_PATHS[user.role], Icon: LayoutDashboard }, ...extraLinks[user.role]]

  return (
    <>
      <div className="flex h-16 items-center justify-between border-b border-neutral-200 bg-white px-4 md:hidden">
        <Link to="/" className="rounded-lg">
          <img src={logo} alt="UniStay home" className="h-8 w-auto" />
        </Link>
        <button
          type="button"
          onClick={() => setIsDrawerOpen(true)}
          aria-label="Open menu"
          aria-expanded={isDrawerOpen}
          className="rounded-lg p-2 text-neutral-900 hover:bg-neutral-100"
        >
          <Menu size={22} aria-hidden="true" />
        </button>
      </div>

      {/* Dark background behind the open drawer: clicking it closes the drawer */}
      {isDrawerOpen && (
        <button type="button" onClick={closeDrawer} aria-label="Close menu" className="fixed inset-0 z-40 bg-black/50 md:hidden" />
      )}

      {/* "invisible" also stops the keyboard from reaching the links while the drawer is closed */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-72 flex-col gap-6 bg-white p-5 transition-transform md:visible md:sticky md:top-0 md:h-screen md:w-64 md:shrink-0 md:translate-x-0 md:border-r md:border-neutral-200 ${
          isDrawerOpen ? 'translate-x-0' : 'invisible -translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between">
          <Link to="/" className="rounded-lg">
            <img src={logo} alt="UniStay home" className="h-8 w-auto" />
          </Link>
          <button type="button" onClick={closeDrawer} aria-label="Close menu" className="rounded-lg p-2 hover:bg-neutral-100 md:hidden">
            <X size={20} aria-hidden="true" />
          </button>
        </div>

        <nav className="flex flex-1 flex-col gap-1 overflow-y-auto">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to} end onClick={closeDrawer} className={linkClasses}>
              <link.Icon size={18} aria-hidden="true" />
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center justify-between gap-3 border-t border-neutral-200 pt-4">
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold">{user.fullName}</p>
            <p className="text-xs capitalize text-neutral-500">{user.role}</p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-neutral-600 hover:bg-neutral-100 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-black"
          >
            <LogOut size={16} aria-hidden="true" />
            Log out
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
