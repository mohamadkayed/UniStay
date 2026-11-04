# 8. React concepts used

Each concept below has a short explanation and the places where **your** code uses it.

## Components

A component is a JavaScript function that returns JSX. Its name starts with a capital letter so React can tell it apart from HTML tags.

<div class="code-path">src/components/ui/Loader.jsx · 12 lines</div>

```jsx start=1
import { Loader2 } from 'lucide-react'

function Loader({ size = 24, label = 'Loading...' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 text-neutral-500">
      <Loader2 size={size} className="animate-spin" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export default Loader
```

Used everywhere: every file in `components/`, `layout/` and `pages/` exports one component (`CLAUDE.md`: one component per file). A small exception is `StatusIcon` inside `VerifyEmail.jsx`, a helper only that page uses.

## JSX

JSX looks like HTML but is JavaScript. Differences you see in the code:

| HTML | JSX | Example in the code |
|---|---|---|
| `class="…"` | `className="…"` | everywhere |
| `for="email"` | `htmlFor="email"` | `Input.jsx` line 13 |
| `onclick="…"` | `onClick={handler}` | `Navbar.jsx` line 76 |
| text only | `{expression}` | `{dorm.title}`, `{formatPrice(dorm.rent)}` |
| `<!-- comment -->` | `{/* comment */}` | `AppRoutes.jsx` line 22 |
| `'` in text | `&apos;` | `"Didn&apos;t get it?"` in `VerifyEmail.jsx` |

## Props

Props are the **inputs** of a component, written like HTML attributes. The child cannot change them; it can only call functions the parent gives it.

- `DormCard dorm={dorm} isSaved={…} onToggleSave={toggleSave}` (`SearchResults.jsx`, `FeaturedDorms.jsx`).
- `RoleToggle role={role} onChange={setRole}` (`Register.jsx` line 93) — the parent gives its state setter as a prop: this is how a child **sends data up**.
- **Default props** with `=`: `Button({ variant = 'primary', size = 'md', type = 'button' … })`.
- **`children`**: whatever is written between the opening and closing tags: `<Alert type="error">{errorMessage}</Alert>`, `<DashboardLayout>…</DashboardLayout>`, `<ProtectedRoute><Notifications /></ProtectedRoute>`.
- **Rest props** `...rest` (`Button.jsx`, `Input.jsx`, `Select.jsx`): pass every extra prop (`onChange`, `name`, `autoComplete`…) to the real HTML element.

## useState

`const [value, setValue] = useState(initialValue)` gives a value that **survives re-renders** and a function to change it. Calling the setter re-renders the component.

- Simple values: `isLoading`, `errorMessage`, `isMenuOpen` (`Navbar.jsx` line 21).
- One object for a whole form: `form` in `Register.jsx` lines 22–30.
- Lazy initial value (a function): `useState(getSavedUser)` in `AuthContext.jsx` line 17.
- **Never change state in place.** Make a new object or array: `setForm({ ...form, [name]: value })`, `setReadIds([...readIds, id])`.
- **Updater form** when the new value depends on the old one and clicks can be fast: `setCurrentIndex((index) => index + 1)` in `PhotoGallery.jsx`.

## Derived values (no extra state)

If a value can be **calculated** from props or state, it is calculated during render instead of stored:

- `totals` in `DormCostBox.jsx` (recalculated when `transportCost` changes).
- `unreadTotal`, `visible`, `groups` in `Notifications.jsx`.
- `filters` from the URL in `SearchDorms.jsx`.
- `isLoading` in `useFetch.js` (`result.requestKey !== requestKey`).

Less state means fewer bugs: there is nothing to forget to update.

## Controlled inputs

An input whose value comes **from state** and whose `onChange` **updates that state**. React is the single source of truth for the value.

```text
<Input value={email} onChange={(event) => setEmail(event.target.value)} />
```

- Every form: `Register`, `Login`, `ForgotPassword`, `ResetPassword`, `RequestForm`, `Filters`, `HeroSection`, `DormCostBox` (transport field).
- Checkboxes use `checked` instead of `value` (`Register.jsx` line 118, `Filters.jsx` line 73).
- One handler for many inputs thanks to `name` (`Register.handleChange`, `Filters.handleChange`).

## Events and `preventDefault`

`onSubmit={handleSubmit}` on a `<form>`; the first line of every submit handler is `event.preventDefault()`, which stops the browser's default "reload the page and send the form".

## useEffect

`useEffect(() => { … }, [dependencies])` runs code **after** React has drawn the component, and again whenever a dependency changes. The function it returns (**cleanup**) runs before the next run and when the component disappears.

| Where | What it does | Dependencies |
|---|---|---|
| `useFetch.js` line 13 | Starts the request; ignores outdated answers | `[requestKey]` |
| `VerifyEmail.jsx` line 32 | Sends the token once | `[token]` |
| `ResendEmail.jsx` line 22 | 60-second countdown with `setTimeout` | `[secondsLeft]` |
| `ResetPassword.jsx` line 26 | Goes to login 2 s after success | `[isSuccess, navigate]` |
| `NotificationBell.jsx` line 14 | Refreshes the unread count | `[location.pathname, user, setUnreadCount]` |

## useRef

`useRef(value)` keeps a value between renders **without** re-rendering when it changes. Used once: `hasRequested` in `VerifyEmail.jsx` (line 30), so the verify request is sent only once even when `StrictMode` runs the effect twice.

## Context (createContext, Provider, useContext)

A way to share data with any component inside a provider, without passing props through every level.

1. Create: `export const AuthContext = createContext(null)` (`AuthContext.jsx` line 4).
2. Provide: `<AuthContext.Provider value={{ user, token, login, logout, unreadCount, setUnreadCount }}>` (line 38).
3. Use: `useContext(AuthContext)`, wrapped in our hook `useAuth()`.

Used by: `Navbar`, `Sidebar`, `NotificationBell`, `ProtectedRoute`, `GuestRoute`, `Login`, `DashboardPlaceholder`, `RequestForm`, `MobileRequestBar`, `DormDetails`, `Notifications`, `useSavedDorms`.

## Custom hooks

Functions starting with `use` that combine other hooks so components stay short:

- `useAuth` — reads the Context.
- `useFetch` — loading / data / error / refetch for any GET.
- `useSavedDorms` — the save heart logic, shared by three pages.

**Rules of hooks** (checked by `eslint-plugin-react-hooks`): call hooks only at the top level of a component or custom hook, never inside `if`, loops or after an early `return`. That is why `RequestForm.jsx` declares all its `useState`s before `if (user && …) return null`.

## Conditional rendering

| Pattern | Meaning | Example |
|---|---|---|
| `{condition && <X />}` | Show X only if true | `{errorMessage && <Alert …/>}` |
| `{condition ? <A /> : <B />}` | Choose one | `{isLoading ? <Loader /> : <grid />}` in `FeaturedDorms` |
| early `return` | Whole different screen | `if (error) return <Alert …/>` in `SearchResults`, `DormDetails` |
| `return null` | Render nothing | `Pagination` with one page, `RequestForm` for owners |

## Lists with `.map` and `key`

`array.map(item => <Element key={…} />)` turns data into elements. The **`key`** must be unique and stable among siblings, so React can tell which item is which when the list changes (use ids, not the index, when the list can change).

- `result.dorms.map(dorm => <DormCard key={dorm._id} …/>)`
- `AMENITIES.map(amenity => <label key={amenity.value} …>)`
- `group.items.map(notification => <NotificationItem key={notification._id} …/>)`
- `Fragment` with a key when one item returns two elements (`VerifySteps.jsx` line 16).

## Routing hooks and components (React Router)

| Hook / component | What it gives | Where |
|---|---|---|
| `BrowserRouter` | Routing for the whole app | `App.jsx` |
| `Routes`, `Route` | URL → page | `AppRoutes.jsx` |
| `Outlet` | Where the child page goes in a layout | `MainLayout.jsx` |
| `Link`, `NavLink` | Links without page reload | Navbar, cards, footer… |
| `Navigate` | Redirect while rendering | `ProtectedRoute`, `GuestRoute` |
| `useNavigate` | Go to a page from code | after login, after register, hero search, back button |
| `useParams` | `:token`, `:id` from the URL | `VerifyEmail`, `ResetPassword`, `DormDetails` |
| `useSearchParams` | Read/write `?key=value` | `Register` (`role`), `VerifyEmail` (`email`), `SearchDorms` (all filters) |
| `useLocation` | Current URL | `NotificationBell` |

## async / await and Promises

A **Promise** is a value that arrives later (a server answer). `await` waits for it inside an `async` function; `try/catch/finally` handles success, failure and "always".

```text
setIsLoading(true)
try {
  const { token, user } = await login({ email, password })   // wait for the server
  auth.login(token, user)                                      // success
} catch (error) {
  setErrorMessage(getErrorMessage(error, '...'))              // failure
} finally {
  setIsLoading(false)                                          // always
}
```

The same pattern is in every form. `useFetch` and `VerifyEmail` use the other style, `.then(...).catch(...)`, which does the same thing.

## Small JavaScript features you meet often

| Feature | Example in the code |
|---|---|
| Destructuring | `const { user, logout } = useAuth()`; `function Input({ label, id, error })` |
| Spread `...` | `{ ...form, email }`, `[...readIds, id]`, `{...rest}` |
| Optional chaining `?.` | `error.response?.data?.message`, `user?.role` |
| Template literals | `` `/dorms/${dormId}` ``, `` `Resend again in ${secondsLeft}s` `` |
| Ternary `? :` | `dorm ? mockResponse(dorm) : mockError(404, …)` |
| Array methods | `filter`, `map`, `find`, `some`, `every`, `includes`, `reduce`, `slice`, `sort` |
| `Object.entries` / `Object.keys` | `getDorms` param cleaning, "is the errors object empty?" |
