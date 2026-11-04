# 6.4 Screen 04 — Login (and the role dashboards)

**URL:** `/login` · **Layout:** its own split screen · **Who:** visitors only (`GuestRoute`)

After a successful login, each role goes to its own dashboard: `/student`, `/owner` or `/admin`. The dashboards are placeholders for now ("Welcome, name") with a sidebar.

## Files used

| File | Job |
|---|---|
| `pages/auth/Login.jsx` | Email + password form, login, redirect by role, "not verified" message. |
| `pages/auth/LoginSidePanel.jsx` | The dark panel on the right (large screens). |
| `context/AuthContext.jsx` | `login(token, user)` saves the session. |
| `utils/constants.js` | `DASHBOARD_PATHS` (role → URL). |
| `components/common/ProtectedRoute.jsx` | Protects the three dashboards. |
| `components/common/GuestRoute.jsx` | Sends logged-in users away from `/login`. |
| `layout/DashboardLayout.jsx`, `layout/Sidebar.jsx` | Dashboard frame: sidebar + content. |
| `pages/dashboard/DashboardPlaceholder.jsx` | "Welcome, name" page used by all three roles. |

## Main user action: logging in

1. The user types the email and password → `setEmail` / `setPassword` (controlled inputs, lines 89–94).
2. Clicks **Log in** → **`Login.jsx` → `handleSubmit`** (line 32).
3. Lines 37–41: check the email format and that a password was typed; if not, errors under the fields and stop.
4. Line 43: loading on.
5. Line 45: **`authService.login({ email, password })`** → **`api.js`** → `POST /api/auth/login`. The answer is `{ token, user }`, which is destructured immediately.
6. Line 46: **`AuthContext.login(token, user)`** saves both in `localStorage` and in state. Every component using `useAuth()` re-renders: the navbar now shows "Log out", "Dashboard" and the bell.
7. Line 47: `navigate(DASHBOARD_PATHS[user.role], { replace: true })` → e.g. `/student`. `replace` removes `/login` from the history, so Back does not return to the login form.
8. **`AppRoutes.jsx`**: `/student` is wrapped in `ProtectedRoute allowedRoles={['student']}` → the user is a student → **`DashboardPlaceholder`** shows "Welcome, Nour".
9. If the server answers `403` with `code: 'EMAIL_NOT_VERIFIED'` (line 50) → an info Alert with a "Verify my email" link to `/verify-email/sent?email=…`.
10. Any other error → line 51 → red Alert with the server's message ("Invalid email or password") or "Could not reach the server…".

## Important code

### Login.jsx

<div class="code-path">src/pages/auth/Login.jsx · lines 15–55</div>

```jsx start=15
const roleChips = [
  { label: 'Student', Icon: GraduationCap },
  { label: 'Property owner', Icon: House },
  { label: 'Admin', Icon: ShieldCheck },
]

function Login() {
  const navigate = useNavigate()
  const auth = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isNotVerified, setIsNotVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setIsNotVerified(false)

    const formErrors = {}
    if (!isValidEmail(email.trim())) formErrors.email = 'Enter a valid email'
    if (!password) formErrors.password = 'Password is required'
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      const { token, user } = await login({ email: email.trim(), password })
      auth.login(token, user)
      navigate(DASHBOARD_PATHS[user.role], { replace: true })
    } catch (error) {
      // The backend answers 403 + code EMAIL_NOT_VERIFIED when the account is not verified yet
      if (error.response?.data?.code === 'EMAIL_NOT_VERIFIED') setIsNotVerified(true)
      else setErrorMessage(getErrorMessage(error, 'Could not log you in. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }
```

- Lines 15–19: the three role chips shown under the form ("You'll go straight to your dashboard").
- Line 23: `const auth = useAuth()` — named `auth` because the name `login` is already used by the service function imported on line 8.
- Line 29: `isNotVerified` decides if the special "verify your email" Alert is shown.
- Lines 34–35: clear old messages at the start of every submit.
- Line 45: **destructuring the answer**: `const { token, user } = …` takes the two fields out of the response object.
- Line 50: `error.response?.data?.code` — every `?.` protects against a missing part (e.g. no `response` when the server is offline).

<div class="code-path">src/pages/auth/Login.jsx · lines 75–104</div>

```jsx start=75
          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {errorMessage && <Alert type="error">{errorMessage}</Alert>}
            {isNotVerified && (
              <Alert type="info">
                <p>Your email is not verified yet. Check your inbox or get a new link.</p>
                <Link
                  to={`/verify-email/sent?email=${encodeURIComponent(email.trim())}`}
                  className="mt-2 inline-block font-semibold text-black underline"
                >
                  Verify my email
                </Link>
              </Alert>
            )}

            <Input id="email" label="Email" type="email" autoComplete="email"
              value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />

            <div>
              <Input id="password" label="Password" type="password" autoComplete="current-password"
                value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
              <Link to="/forgot-password" className="mt-2 inline-block text-sm font-medium text-neutral-600 hover:text-black">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
              {isLoading ? 'Logging in...' : 'Log in'}
              {!isLoading && <ArrowRight size={18} aria-hidden="true" />}
            </Button>
          </form>
```

- Lines 77–87: the "not verified" Alert contains a link that carries the email in the URL, so the verify page can resend to it immediately.
- Line 95: "Forgot password?" → `/forgot-password` (Section 6.5).
- Line 100: the same big button as every auth screen (`size="lg"`).

### The dashboards

<div class="code-path">src/pages/dashboard/DashboardPlaceholder.jsx · 18 lines</div>

```jsx start=1
import DashboardLayout from '../../layout/DashboardLayout'
import useAuth from '../../hooks/useAuth'

// Temporary dashboard used by student, owner and admin until the real screens are built
function DashboardPlaceholder({ title }) {
  const { user } = useAuth()
  const firstName = user.fullName.split(' ')[0]

  return (
    <DashboardLayout>
      <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{title}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome, {firstName}</h1>
      <p className="mt-2 text-neutral-600">Your dashboard is coming soon.</p>
    </DashboardLayout>
  )
}

export default DashboardPlaceholder
```

- Line 5: `title` comes from `AppRoutes` ("Student dashboard", "Owner dashboard", "Admin dashboard"), so one component serves three roles.
- Line 7: `"Test Student".split(' ')[0]` → `"Test"`: the first name.
- Line 10: the content is passed as `children` into `DashboardLayout`.

<div class="code-path">src/layout/Sidebar.jsx · 61 lines</div>

```jsx start=1
import { Link, NavLink } from 'react-router-dom'
import { Calculator, LayoutDashboard, LogOut, Search } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { DASHBOARD_PATHS, ROLES } from '../utils/constants'
import logo from '../assets/logo/unistay-logo-black.svg'

// Extra links per role. More are added as each screen gets built.
const extraLinks = {
  [ROLES.STUDENT]: [
    { label: 'Find dorms', to: '/search', Icon: Search },
    { label: 'Cost calculator', to: '/calculator', Icon: Calculator },
  ],
  [ROLES.OWNER]: [],
  [ROLES.ADMIN]: [],
}

const linkClasses = ({ isActive }) =>
  `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium ${
    isActive ? 'bg-neutral-100 text-black' : 'text-neutral-600 hover:bg-neutral-50 hover:text-black'
  }`

// Logging out here needs no navigate(): once user is null, ProtectedRoute sends us to /login
function Sidebar() {
  const { user, logout } = useAuth()

  const links = [{ label: 'Dashboard', to: DASHBOARD_PATHS[user.role], Icon: LayoutDashboard }, ...extraLinks[user.role]]

  return (
    <aside className="flex flex-col gap-4 border-b border-neutral-200 bg-white p-4 md:min-h-screen md:w-64 md:border-b-0 md:border-r md:p-5">
      <Link to="/" className="rounded-lg">
        <img src={logo} alt="UniStay home" className="h-8 w-auto" />
      </Link>

      <nav className="flex gap-1 overflow-x-auto md:mt-6 md:flex-col">
        {links.map((link) => (
          <NavLink key={link.to} to={link.to} end className={linkClasses}>
            <link.Icon size={18} aria-hidden="true" />
            <span className="whitespace-nowrap">{link.label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="flex items-center justify-between gap-3 border-t border-neutral-200 pt-4 md:mt-auto">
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
  )
}

export default Sidebar
```

- Lines 8–15: extra links per role. The keys are written as `[ROLES.STUDENT]`, which means "the key is the value of `ROLES.STUDENT`" (`'student'`).
- Lines 17–20: `NavLink` can take a **function** as `className`; React Router calls it with `{ isActive }`, so the current page's link gets a grey background.
- Line 26: the Dashboard link first, then the role's extra links (the `...` spread puts the items of one array into another).
- Line 36: `end` means "active only on exactly this URL".
- Line 50: **Log out** calls `logout()` directly. No `navigate` is needed: when `user` becomes `null`, the dashboard's `ProtectedRoute` immediately sends the user to `/login` (line 22 explains this).
- Line 29: on phones the sidebar sits on top of the page (`border-b`); from `md` it becomes a 256-px column (`md:w-64`).

<div class="code-path">src/layout/DashboardLayout.jsx · 13 lines</div>

```jsx start=1
import Sidebar from './Sidebar'

// Sidebar on the left (on top on phones) and the page content next to it
function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-neutral-50 md:flex">
      <Sidebar />
      <main className="flex-1 px-4 py-8 sm:px-8 md:py-10">{children}</main>
    </div>
  )
}

export default DashboardLayout
```

## Why log out goes to different places

| Where | Code | Result |
|---|---|---|
| Navbar (public pages) | `handleLogout`: `logout()` then `navigate('/')` | Home page. |
| Dashboard sidebar | `onClick={logout}` | `ProtectedRoute` sends to `/login`. |

During testing, calling `navigate('/')` after `logout()` in the sidebar still ended on `/login`: React Router runs navigation as a lower-priority update, so `ProtectedRoute` reacted first. Instead of fighting it with complex code, the sidebar simply lets `ProtectedRoute` do the redirect.

## States handled

| State | Code | What the user sees |
|---|---|---|
| Field errors | `errors` | "Enter a valid email" / "Password is required". |
| Loading | `isLoading` | "Logging in..." + spinner, disabled button. |
| Wrong credentials / offline | `errorMessage` | Red Alert with the server's message or "Could not reach the server…". |
| Not verified | `isNotVerified` | Info Alert with a "Verify my email" link. |
| Success | `auth.login` + `navigate` | The role's dashboard. |
| Already logged in | `GuestRoute` | Sent to their dashboard. |
| Wrong role on a dashboard | `ProtectedRoute` | Sent to `/`. |
