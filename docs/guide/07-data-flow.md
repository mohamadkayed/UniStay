# 7. Data flow

Data moves through the app in one direction, always through the same layers:

```text
 ┌────────────┐  user action   ┌──────────────┐  function call  ┌──────────────┐
 │    PAGE    │ ─────────────▶ │   SERVICE    │ ──────────────▶ │    api.js    │
 │ (component)│                │ (services/*) │                 │ (axios inst.)│
 └────────────┘                └──────────────┘                 └──────┬───────┘
       ▲                              │ if USE_MOCK                    │ HTTP request
       │                              ▼                                ▼ + Bearer token
       │                       ┌──────────────┐                 ┌──────────────┐
       │                       │  mockData.js │                 │   BACKEND    │
       │                       │ (fake answer)│                 │ Express + DB │
       │                       └──────┬───────┘                 └──────┬───────┘
       │                              │ Promise (400 ms)               │ JSON response
       │                              ▼                                ▼
       │   setState / useFetch  ┌──────────────────────────────────────────────┐
       └─────────────────────── │   response.data  (or an error → catch)       │
            React re-renders    └──────────────────────────────────────────────┘
```

1. **Page** — the user clicks or types. A handler (`handleSubmit`, `handleApplyFilters`…) or `useFetch` calls a **service function**.
2. **Service** — knows *what* to ask (`register`, `getDorms`) and *where* (`endpoints.js`). In mock mode it answers itself with fake data.
3. **`api.js`** — adds the base URL and the `Authorization: Bearer <token>` header.
4. **Backend** — answers with JSON (or an error status).
5. **Response** — the service returns `response.data`; on error, axios throws and the page's `catch` (or `useFetch`) receives it.
6. **State** — the page saves the answer with a setter (`setResult`, `setIsSuccess`…).
7. **UI** — React re-renders the components that use that state.

## Flow 1 — a form that sends data (Login)

```text
User clicks "Log in"
 │
 ▼  pages/auth/Login.jsx · handleSubmit()
 │    validate email + password (utils/validators.js · isValidEmail)
 │    setIsLoading(true)  ──────────────────▶ button shows spinner
 ▼
 services/authService.js · login({ email, password })
 ▼
 services/api.js · api.post('/auth/login', body)   (+ Bearer token if any)
 ▼
 BACKEND  POST /api/auth/login
 │
 ├── 200 { token, user } ───▶ Login.jsx: auth.login(token, user)
 │                               │  context/AuthContext.jsx: localStorage + setToken/setUser
 │                               │  → Navbar, Bell, ProtectedRoute re-render
 │                               ▼
 │                            navigate(DASHBOARD_PATHS[user.role])  → /student
 │
 ├── 403 { code: EMAIL_NOT_VERIFIED } ─▶ setIsNotVerified(true) → info Alert + link
 │
 └── other error / offline ──▶ getErrorMessage(error) → setErrorMessage → red Alert
 │
 ▼  finally: setIsLoading(false)
```

## Flow 2 — a page that reads data (Search)

```text
URL /search?city=Beirut&page=2
 │
 ▼  pages/dorms/SearchDorms.jsx
 │    readFilters(searchParams)  → { city: 'Beirut', page: 2, ... }
 │    useFetch(() => getDorms({ ...filters, limit: 9 }), [searchParams.toString()])
 ▼
 hooks/useFetch.js · useEffect → fetchData()
 ▼
 services/dormService.js · getDorms(filters)
 │    remove empty filters, join arrays ("wifi,ac")
 │    USE_MOCK ? searchMockDorms(params) : api.get('/dorms', { params })
 ▼
 { dorms, total, page, pages }
 ▼
 useFetch · setResult({ requestKey, data })   → isLoading becomes false
 ▼
 SearchResults.jsx → DormCard × 9 + Pagination
```

When the user changes a filter, only the **URL** changes. The new URL changes `searchParams.toString()`, which is the dependency of `useFetch`, which loads again. The URL is the **single source of truth** for the search.

## Flow 3 — shared state across the app (unread badge)

```text
 AuthContext { unreadCount, setUnreadCount }
     ▲                     ▲
     │ set on route change │ set after mark read
     │                     │
 layout/NotificationBell   pages/notifications/Notifications
 (getNotifications         (markAsRead → setUnreadCount(n - 1),
  unreadOnly: true)          markAllAsRead → setUnreadCount(0))
     │
     ▼
 badge: hidden / 1..9 / "9+"
```

## Where each kind of data lives

| Data | Lives in | Why there |
|---|---|---|
| Logged-in user, token | `AuthContext` + `localStorage` | Needed everywhere; must survive a refresh. |
| Unread notification count | `AuthContext` | Needed by the navbar and the notifications page. |
| Search filters, sort, page | The **URL** (`useSearchParams`) | Refresh and shared links keep them; the landing search can open them. |
| Data from the server (dorms, notifications) | `useFetch` state inside the page | Only that page needs it; reloaded when needed. |
| Form fields, errors, loading flags | `useState` inside the form component | Only that form needs them. |
| Things derived from other values (totals, unread count on the page, visible list) | **Calculated during render** | No extra state to keep in sync. |
| Fixed lists (roles, cities…) | `utils/constants.js` | Never change while the app runs. |

## Errors: one path for every failure

```text
axios error ─┐
             ├──▶ utils/getErrorMessage.js
mockError ───┘         │
                       ├── error.response.data.message exists → show the server's message
                       ├── no error.response (offline)         → "Could not reach the server…"
                       └── otherwise                           → the page's fallback text
```

Because `mockError` returns the same shape as an axios error, pages never need special code for mock mode.
