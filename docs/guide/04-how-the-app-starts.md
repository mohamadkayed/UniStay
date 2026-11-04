# 4. How the app starts

When someone opens `http://localhost:5173/search`, these files run in this order:

```text
Browser asks for the page
        │
        ▼
index.html ............ the only HTML file, contains <div id="root"> and loads main.jsx
        │
        ▼
src/main.jsx .......... loads index.css, creates the React root, renders <App />
        │
        ▼
src/App.jsx ........... <BrowserRouter> → <AuthProvider> → <AppRoutes />
        │
        ▼
src/context/AuthContext.jsx ... reads token + user from localStorage (still logged in after refresh)
        │
        ▼
src/routes/AppRoutes.jsx ...... looks at the URL "/search" and picks the matching <Route>
        │
        ▼
src/layout/MainLayout.jsx ..... Navbar + <Outlet /> + Footer
        │
        ▼
src/pages/dorms/SearchDorms.jsx  the page that appears inside <Outlet />
```

## Step 1 — `index.html`

<div class="code-path">index.html · 15 lines</div>

```html start=1
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <link rel="icon" type="image/svg+xml" href="/favicon.svg" />
    <link rel="icon" href="/favicon.ico" sizes="any" />
    <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>UniStay - Smart student housing for Lebanon</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.jsx"></script>
  </body>
</html>
```

- Line 1: tells the browser this is a modern HTML5 page.
- Line 2: `lang="en"` helps screen readers and search engines know the language.
- Line 4: `UTF-8` lets the page show any character (é, ≈, ·, Arabic later).
- Lines 5–7: the favicons from the `public/` folder. Three files because different browsers and phones want different formats.
- Line 8: the **viewport** tag. Without it, phones would show a zoomed-out desktop page. It is the reason `sm:` / `md:` Tailwind classes work on phones.
- Line 9: the text in the browser tab.
- Line 12: an **empty** box. React will draw the whole app inside it.
- Line 13: loads `main.jsx`. `type="module"` allows `import` statements. Vite turns the JSX into normal JavaScript while serving it.

This is a **single-page application (SPA)**: the browser downloads this one HTML page once. After that, React Router changes what is inside `#root` when the URL changes, without asking the server for a new page.

## Step 2 — `src/main.jsx`

<div class="code-path">src/main.jsx · 10 lines</div>

```jsx start=1
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
```

- Line 1: `StrictMode` is a development helper. It runs some code twice on purpose (for example effects) to reveal bugs. It does nothing in the production build. (This is why `VerifyEmail` needs a small guard, see Chapter 6.)
- Line 2: `createRoot` is how React 19 attaches itself to a real DOM element.
- Line 3: importing a CSS file in JavaScript is a Vite feature: the styles are added to the page.
- Line 4: imports our top component.
- Line 6: finds `<div id="root">` from `index.html` and creates the React root there.
- Lines 7–9: renders `<App />` (inside `StrictMode`).

## Step 3 — `src/index.css`

<div class="code-path">src/index.css · 17 lines</div>

```css start=1
@import url('https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap');
@import "tailwindcss";

@theme {
  --font-sans: 'Plus Jakarta Sans', ui-sans-serif, system-ui, sans-serif;
}

body {
  @apply bg-white text-neutral-900 antialiased;
}

/* Visible focus ring for keyboard users on every link and button (Button has its own ring) */
a:focus-visible,
button:focus-visible,
input[type='checkbox']:focus-visible {
  @apply outline-2 outline-offset-2 outline-black;
}
```

- Line 1: downloads the **Plus Jakarta Sans** font from Google Fonts (weights 400 to 800).
- Line 2: loads all of Tailwind. From now on every Tailwind class works.
- Lines 4–6: `@theme` is Tailwind v4's way to change the design settings. We say: the default sans font (`font-sans`) is Plus Jakarta Sans. Tailwind uses `font-sans` for the whole page, so every text uses our font.
- Lines 8–10: the page background is white, text is almost black (`neutral-900`), and `antialiased` makes fonts look smoother. `@apply` lets us use Tailwind classes inside CSS.
- Lines 12–17: a **visible focus ring** for keyboard users. When someone presses Tab, the focused link, button or checkbox gets a black outline. `:focus-visible` means "only when focus came from the keyboard", so mouse users don't see it. This follows the accessibility rule in `CLAUDE.md`.

## Step 4 — `src/App.jsx`

<div class="code-path">src/App.jsx · 15 lines</div>

```jsx start=1
import { BrowserRouter } from 'react-router-dom'
import { AuthProvider } from './context/AuthContext'
import AppRoutes from './routes/AppRoutes'

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
```

`App` does only one thing: it puts three **providers** around each other.

- Line 7: `BrowserRouter` watches the address bar. Every component inside it can use routing (`Link`, `useNavigate`, `useParams`…).
- Line 8: `AuthProvider` (our Context, next step). Every component inside can call `useAuth()` to know who is logged in. It is **inside** `BrowserRouter` so that auth code could use navigation if needed.
- Line 9: `AppRoutes` decides which page to show.

The order matters: something can only use a provider if it is **inside** it. Because `AppRoutes` is inside both, every page can use routing and auth.

## Step 5 — `src/context/AuthContext.jsx`

<div class="code-path">src/context/AuthContext.jsx · 42 lines</div>

```jsx start=1
import { createContext, useState } from 'react'

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null)

// Read the saved user safely (the saved text could be broken)
function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'))
  const [user, setUser] = useState(getSavedUser)
  // Unread notifications of this user. Kept here because the Navbar bell and the
  // Notifications page both need it, and it belongs to the logged-in user (reset on logout).
  const [unreadCount, setUnreadCount] = useState(0)

  const login = (newToken, newUser) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setUnreadCount(0)
  }

  return (
    <AuthContext.Provider value={{ user, token, login, logout, unreadCount, setUnreadCount }}>
      {children}
    </AuthContext.Provider>
  )
}
```

**What a Context is.** Normally data goes from a parent to a child through **props**. When many components far apart need the same data (who is logged in), passing it through every level is painful. A **Context** is a box that any component inside the provider can open directly.

- Line 4: `createContext(null)` creates the box. `null` is the value if someone reads it outside the provider. Line 3 turns off a lint rule that wants component files to export only components (this file also exports the Context object).
- Lines 7–13: `getSavedUser` reads the user saved in the browser's `localStorage`. The value is text, so `JSON.parse` turns it back into an object. If the text is broken, `JSON.parse` throws an error; `try/catch` returns `null` instead of crashing the whole app.
- Line 15: `AuthProvider` is a component. `children` is whatever is written between `<AuthProvider>` and `</AuthProvider>` in `App.jsx`.
- Line 16: the token starts as whatever was saved. So after a refresh the user is **still logged in**.
- Line 17: `useState(getSavedUser)` passes the **function itself** (no parentheses). React calls it only once, on the first render. This is called *lazy initial state*.
- Line 20: the number of unread notifications, shared by the navbar bell and the notifications page (Chapter 6, screen 08).
- Lines 22–27: `login` saves the token and user both in `localStorage` (so they survive a refresh) and in state (so React re-renders every component that uses them).
- Lines 29–35: `logout` removes everything and resets the unread count.
- Line 38: `value` is what every component gets from `useAuth()`.

## Step 6 — `src/routes/AppRoutes.jsx`

<div class="code-path">src/routes/AppRoutes.jsx · 56 lines</div>

```jsx start=1
import { Routes, Route } from 'react-router-dom'
import GuestRoute from '../components/common/GuestRoute'
import ProtectedRoute from '../components/common/ProtectedRoute'
import MainLayout from '../layout/MainLayout'
import Landing from '../pages/landing/Landing'
import ForgotPassword from '../pages/auth/ForgotPassword'
import Login from '../pages/auth/Login'
import Register from '../pages/auth/Register'
import ResetPassword from '../pages/auth/ResetPassword'
import VerifyEmail from '../pages/auth/VerifyEmail'
import DormDetails from '../pages/dorms/DormDetails'
import SearchDorms from '../pages/dorms/SearchDorms'
import Notifications from '../pages/notifications/Notifications'
import DashboardPlaceholder from '../pages/dashboard/DashboardPlaceholder'
import ComingSoonPage from '../pages/comingSoon/ComingSoonPage'
import NotFoundPage from '../pages/notFound/NotFoundPage'
import { ROLES } from '../utils/constants'

function AppRoutes() {
  return (
    <Routes>
      {/* Auth screens have their own full-page layout (no navbar) */}
      <Route path="/login" element={<GuestRoute><Login /></GuestRoute>} />
      <Route path="/register" element={<GuestRoute><Register /></GuestRoute>} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/reset-password/:token" element={<ResetPassword />} />
      <Route path="/verify-email/sent" element={<VerifyEmail />} />
      <Route path="/verify-email/:token" element={<VerifyEmail />} />

      {/* Dashboards: only for logged-in users with the right role */}
      <Route
        path="/student"
        element={<ProtectedRoute allowedRoles={[ROLES.STUDENT]}><DashboardPlaceholder title="Student dashboard" /></ProtectedRoute>}
      />
      <Route
        path="/owner"
        element={<ProtectedRoute allowedRoles={[ROLES.OWNER]}><DashboardPlaceholder title="Owner dashboard" /></ProtectedRoute>}
      />
      <Route
        path="/admin"
        element={<ProtectedRoute allowedRoles={[ROLES.ADMIN]}><DashboardPlaceholder title="Admin dashboard" /></ProtectedRoute>}
      />

      <Route element={<MainLayout />}>
        <Route path="/" element={<Landing />} />
        <Route path="/search" element={<SearchDorms />} />
        <Route path="/dorms/:id" element={<DormDetails />} />
        <Route path="/notifications" element={<ProtectedRoute><Notifications /></ProtectedRoute>} />
        <Route path="/calculator" element={<ComingSoonPage title="True Cost Calculator" />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  )
}

export default AppRoutes
```

`<Routes>` looks at the current URL and shows the **first** `<Route>` whose `path` matches.

- Lines 23–28: the auth screens. They have **no** `MainLayout` because their storyboard screens have their own layout (split screen or centered card, no navbar).
  - `/login` and `/register` are wrapped in `GuestRoute`: a logged-in user is sent to their dashboard instead.
  - `:token` is a **URL parameter**. In `/reset-password/abc123`, the page reads `abc123` with `useParams()`.
  - `/verify-email/sent` and `/verify-email/:token` show the same component; React Router prefers the exact text `sent` over the parameter.
- Lines 31–42: the three dashboards, wrapped in `ProtectedRoute` with `allowedRoles`, so a student cannot open `/admin`.
- Line 44: a **layout route**: it has no `path`, only an `element`. Every route nested inside it (lines 45–50) is drawn inside `MainLayout`, at the place of `<Outlet />`.
- Line 48: `/notifications` is protected without `allowedRoles` → any logged-in role may open it.
- Line 50: `path="*"` matches anything not matched before → the 404 page. It must be last.

## Step 7 — `src/layout/MainLayout.jsx`

<div class="code-path">src/layout/MainLayout.jsx · 17 lines</div>

```jsx start=1
import { Outlet } from 'react-router-dom'
import Navbar from './Navbar'
import Footer from './Footer'

function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout
```

- Line 7: a column at least as tall as the screen (`min-h-screen`).
- Line 9: `flex-1` makes `<main>` take all the free height, so the footer stays at the bottom even on short pages.
- Line 10: `<Outlet />` is the "hole" where React Router puts the child route's page (Landing, SearchDorms…).

## Step 8 — `src/layout/Navbar.jsx`

<div class="code-path">src/layout/Navbar.jsx · 101 lines</div>

```jsx start=1
import { useState } from 'react'
import { Link, NavLink, useNavigate } from 'react-router-dom'
import { Menu, X } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { DASHBOARD_PATHS } from '../utils/constants'
import logo from '../assets/logo/unistay-logo-black.svg'
import NotificationBell from './NotificationBell'

const navLinks = [
  { label: 'Find dorms', to: '/search' },
  { label: 'Cost calculator', to: '/calculator' },
  { label: 'For owners', to: '/register?role=owner' },
]

const linkClasses = 'rounded-lg px-3 py-2 text-left text-sm font-medium text-neutral-600 hover:text-black'
const blackButtonClasses = 'rounded-lg bg-black px-4 py-2 text-center text-sm font-semibold text-white hover:bg-neutral-800'

function Navbar() {
  const navigate = useNavigate()
  const { user, logout } = useAuth()
  const [isMenuOpen, setIsMenuOpen] = useState(false)

  const closeMenu = () => setIsMenuOpen(false)

  const handleLogout = () => {
    logout()
    closeMenu()
    navigate('/')
  }

  // Right side of the navbar: changes when the user is logged in
  const accountLinks = user ? (
    <>
      <button type="button" onClick={handleLogout} className={linkClasses}>
        Log out
      </button>
      <Link to={DASHBOARD_PATHS[user.role]} onClick={closeMenu} className={`md:ml-2 ${blackButtonClasses}`}>
        Dashboard
      </Link>
    </>
  ) : (
    <>
      <NavLink to="/login" onClick={closeMenu} className={linkClasses}>
        Log in
      </NavLink>
      <Link to="/register" onClick={closeMenu} className={`md:ml-2 ${blackButtonClasses}`}>
        Sign up
      </Link>
    </>
  )

  return (
    <header className="sticky top-0 z-40 border-b border-neutral-200 bg-white/90 backdrop-blur">
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="rounded-lg">
          <img src={logo} alt="UniStay" className="h-8 w-auto" />
        </Link>

        <div className="flex items-center gap-1">
          {/* Desktop links */}
          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((link) => (
              <NavLink key={link.to} to={link.to} className={linkClasses}>
                {link.label}
              </NavLink>
            ))}
            {accountLinks}
          </div>

          {/* The bell stays visible on phones too, next to the menu button */}
          {user && <NotificationBell />}

          {/* Mobile hamburger button */}
          <button
            type="button"
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            aria-label={isMenuOpen ? 'Close menu' : 'Open menu'}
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
          {navLinks.map((link) => (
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
```

- Lines 9–13: the three main links as data. Lines 62–66 and 89–93 turn them into `NavLink`s with `.map`, so the list is written once and used twice (desktop and mobile).
- Lines 15–16: Tailwind class strings saved in constants because they repeat.
- Line 21: `isMenuOpen` is `true` while the mobile menu is open.
- Lines 25–29: log out, close the menu, go to the home page.
- Lines 32–50: **conditional rendering**. If `user` exists, show "Log out" + "Dashboard"; otherwise "Log in" + "Sign up". `<>…</>` is a **Fragment**: it groups elements without adding an extra `<div>`. `DASHBOARD_PATHS[user.role]` picks `/student`, `/owner` or `/admin`.
- Line 53: `sticky top-0` keeps the navbar at the top while scrolling; `bg-white/90 backdrop-blur` makes it slightly see-through and blurs what is behind.
- Line 61: `hidden … md:flex` → hidden on phones, shown from 768 px wide.
- Line 71: `{user && <NotificationBell />}` → the bell only exists for logged-in users.
- Lines 74–82: the hamburger button, only on phones (`md:hidden`). `aria-expanded` tells screen readers whether the menu is open.
- Lines 87–96: the mobile menu is rendered only when `isMenuOpen` is true.

`Link` vs `NavLink`: both change the page without reloading. `NavLink` also knows if its link is the current page (useful for an "active" style).

## Step 9 — `src/layout/Footer.jsx`

<div class="code-path">src/layout/Footer.jsx · 25 lines</div>

```jsx start=1
import { Link } from 'react-router-dom'
import logo from '../assets/logo/unistay-logo-black.svg'

function Footer() {
  return (
    <footer className="border-t border-neutral-200 bg-white">
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-8 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <img src={logo} alt="UniStay" className="h-7 w-auto" />
          <p className="mt-2 text-sm text-neutral-500">Smart student housing for Lebanon</p>
        </div>
        <div className="flex gap-4 text-sm text-neutral-600">
          <Link to="/search" className="hover:text-black">Find dorms</Link>
          <Link to="/calculator" className="hover:text-black">Cost calculator</Link>
          <Link to="/register?role=owner" className="hover:text-black">For owners</Link>
        </div>
      </div>
      <p className="border-t border-neutral-100 py-4 text-center text-xs text-neutral-400">
        © {new Date().getFullYear()} UniStay · Lebanon
      </p>
    </footer>
  )
}

export default Footer
```

- Line 7: on phones the two parts are stacked (`flex-col`); from `sm` (640 px) they sit side by side (`sm:flex-row`).
- Line 19: `new Date().getFullYear()` writes the current year, so the copyright never goes out of date.

## Step 10 — the page

Finally the page for the URL appears inside `<Outlet />`. For `/search` that is `SearchDorms`, explained in Chapter 6 (screen 06).

<div class="tip">

**In one sentence:** `index.html` loads `main.jsx`, which renders `App`; `App` gives every component routing (`BrowserRouter`) and login info (`AuthProvider`); `AppRoutes` picks the page from the URL; and `MainLayout` draws the navbar and footer around it.

</div>
