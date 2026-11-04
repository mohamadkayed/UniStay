# 6.9 Screen 08 — Notifications

**URL:** `/notifications` · **Layout:** `MainLayout` · **Who:** any logged-in user (`ProtectedRoute` without roles)

The list of notifications (replies to requests, price drops, roommate requests…), grouped into **Today** and **Earlier**, with **All / Unread** tabs and a **Mark all as read** button. A **bell with a badge** in the navbar shows the unread count on every page.

## Files used

| File | Job |
|---|---|
| `pages/notifications/Notifications.jsx` | Loads the list; tabs, groups, mark one / all as read. |
| `pages/notifications/NotificationItem.jsx` | One notification: icon by type, title, message, "2h ago", unread dot. |
| `layout/NotificationBell.jsx` | Bell + badge in the navbar; refreshes the count on every page change. |
| `context/AuthContext.jsx` | Holds `unreadCount` and `setUnreadCount` (shared by bell and page). |
| `utils/timeAgo.js` | `timeAgo` ("2h ago") and `isToday` (for the groups). |
| `services/notificationService.js` | `getNotifications`, `markAsRead`, `markAllAsRead`. |
| `utils/constants.js` | `NOTIFICATION_TYPES`. |

## Where the unread count lives, and why

The bell (in the navbar) and the page both need the same number, and when the page marks something as read, the bell must change **immediately**. Three options were possible:

| Option | Problem |
|---|---|
| A new `NotificationContext` | `CLAUDE.md` allows only one Context. |
| Lift the state up and pass props | The bell lives in `Navbar` → `MainLayout`, the page lives in `<Outlet />`; we would have to pass props through the layout to every page. |
| **Put it in `AuthContext`** ✔ | Already shared everywhere; the count belongs to the logged-in user, and `logout()` resets it to 0. |

## Main user action: opening an unread notification

1. On any page, **`NotificationBell.jsx`** (lines 14–20) asked `getNotifications({ unreadOnly: true })` after the page changed and saved `unreadCount` in `AuthContext` → the badge shows **3**.
2. The user clicks the bell → `/notifications` → **`ProtectedRoute`** (logged in → OK) → **`Notifications`**.
3. **`Notifications.jsx` line 18**: `useFetch(() => getNotifications(), [])` loads the whole list.
4. Lines 40–46: calculate which are read, the unread total, the visible ones (tab) and the two groups.
5. The user clicks "Price drop on a saved home" → **`NotificationItem`** calls `onOpen(notification)` → **`handleOpen`** (line 48).
6. Line 51: it was unread → **`notificationService.markAsRead(id)`** → `PATCH /api/notifications/:id/read`.
7. Line 52: remember the id as read on this page; line 53: **`setUnreadCount(unreadTotal - 1)`** in `AuthContext` → the bell shows **2** immediately.
8. Line 58: `navigate(notification.link)` → `/dorms/7` (the dorm whose price dropped).
9. On the new page, the bell asks the server again (route changed) and gets the real count.

## Important code

### NotificationBell.jsx

<div class="code-path">src/layout/NotificationBell.jsx · 37 lines</div>

```jsx start=1
import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Bell } from 'lucide-react'
import useAuth from '../hooks/useAuth'
import { getNotifications } from '../services/notificationService'

// Bell with the number of unread notifications. Only shown to logged-in users.
function NotificationBell() {
  const { user, unreadCount, setUnreadCount } = useAuth()
  // useLocation tells us the current page, so we can ask for the count again on every page change
  const location = useLocation()

  // Ask the server for the count when the page loads and on every route change (no websockets, no polling)
  useEffect(() => {
    if (!user) return
    getNotifications({ unreadOnly: true })
      .then((result) => setUnreadCount(result.unreadCount))
      // If it fails we keep the last count: a wrong badge is better than an error on every page
      .catch(() => {})
  }, [location.pathname, user, setUnreadCount])

  const badgeText = unreadCount > 9 ? '9+' : unreadCount
  const label = unreadCount > 0 ? `Notifications, ${unreadCount} unread` : 'Notifications'

  return (
    <Link to="/notifications" aria-label={label} className="relative rounded-lg p-2 text-neutral-900 hover:bg-neutral-100">
      <Bell size={22} aria-hidden="true" />
      {unreadCount > 0 && (
        <span className="absolute -right-0.5 -top-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-black px-1 text-[11px] font-bold text-white ring-2 ring-white" aria-hidden="true">
          {badgeText}
        </span>
      )}
    </Link>
  )
}

export default NotificationBell
```

- Line 9: the bell reads the count **and** the setter from `AuthContext`.
- Line 11: **`useLocation()`** gives the current URL. It is not in the `CLAUDE.md` hook list, but it is the standard React Router hook for "which page am I on" (like `useNavigate`).
- Lines 14–20: the effect runs when the page loads and **every time the path changes** (`location.pathname` is a dependency). No websockets and no polling (out of scope in `CLAUDE.md`), so the count is refreshed on navigation only.
- Line 19: an empty `catch`: if the request fails, we keep the last number instead of showing an error on every page.
- Line 22: more than 9 → "9+" (the badge stays small).
- Line 23: the link's `aria-label` contains the real number ("Notifications, 13 unread") for screen readers, while the visual badge (`aria-hidden`) shows "9+".
- Lines 28–32: no badge at all when the count is 0.

### Notifications.jsx — state and calculations

<div class="code-path">src/pages/notifications/Notifications.jsx · lines 15–78</div>

```jsx start=15
function Notifications() {
  const navigate = useNavigate()
  const { setUnreadCount } = useAuth()
  const { data, isLoading, error, refetch } = useFetch(() => getNotifications(), [])

  const [activeTab, setActiveTab] = useState('all')
  // Read on this page without reloading the list: ids read one by one, or "all read"
  const [readIds, setReadIds] = useState([])
  const [isAllRead, setIsAllRead] = useState(false)
  const [isMarkingAll, setIsMarkingAll] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  if (isLoading) return <div className="py-32"><Loader size={36} label="Loading notifications" /></div>

  if (error) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
        </Alert>
      </div>
    )
  }

  const isRead = (notification) => notification.isRead || isAllRead || readIds.includes(notification._id)
  const unreadTotal = data.notifications.filter((notification) => !isRead(notification)).length
  const visible = data.notifications.filter((notification) => activeTab === 'all' || !isRead(notification))
  const groups = [
    { title: 'Today', items: visible.filter((notification) => isToday(notification.createdAt)) },
    { title: 'Earlier', items: visible.filter((notification) => !isToday(notification.createdAt)) },
  ]

  const handleOpen = async (notification) => {
    if (!isRead(notification)) {
      try {
        await markAsRead(notification._id)
        setReadIds([...readIds, notification._id])
        setUnreadCount(unreadTotal - 1)
      } catch {
        // Opening the link matters more than the read mark, so we still continue
      }
    }
    if (notification.link) navigate(notification.link)
  }

  const handleMarkAll = async () => {
    setErrorMessage('')
    setIsMarkingAll(true)
    try {
      await markAllAsRead()
      setIsAllRead(true)
      setUnreadCount(0)
    } catch (markError) {
      setErrorMessage(getErrorMessage(markError, 'Could not mark all as read. Please try again.'))
    } finally {
      setIsMarkingAll(false)
    }
  }

  const tabs = [
    { value: 'all', label: 'All', count: data.notifications.length },
    { value: 'unread', label: 'Unread', count: unreadTotal },
  ]
```

- Line 18: load all notifications once.
- Lines 22–23: instead of reloading the list after every click, the page remembers what was read **here**: a list of ids (`readIds`) and a flag for "mark all" (`isAllRead`).
- Line 27: loading → spinner. Line 29: error → Alert + "Try again".
- Line 40: a notification counts as read if the server said so, or "all" was marked, or it was clicked here.
- Lines 41–46: values **derived** from the data and the state on every render: no extra state needed.
- Lines 54–56: if marking as read fails, we still open the link (opening is what the user really wanted).
- Lines 61–73: **Mark all as read** with its own loading state and error Alert; on success the badge goes to 0.
- Lines 75–78: the two tabs with their counts.

### Notifications.jsx — tabs, groups, empty state

<div class="code-path">src/pages/notifications/Notifications.jsx · lines 97–130</div>

```jsx start=97
      <div className="mt-6 inline-flex gap-1 rounded-lg border border-neutral-200 bg-white p-1">
        {tabs.map((tab) => (
          <button
            key={tab.value}
            type="button"
            onClick={() => setActiveTab(tab.value)}
            aria-pressed={activeTab === tab.value}
            className={`flex items-center gap-2 rounded-md px-4 py-2 text-sm font-semibold ${
              activeTab === tab.value ? 'bg-black text-white' : 'text-neutral-700 hover:bg-neutral-100'
            }`}
          >
            {tab.label}
            <span className={`rounded-full px-2 text-xs ${activeTab === tab.value ? 'bg-white/20' : 'bg-neutral-100'}`}>{tab.count}</span>
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <div className="mt-8">
          <EmptyState title="You're all caught up" message="New replies and updates about your homes will show up here." />
        </div>
      ) : (
        groups.filter((group) => group.items.length > 0).map((group) => (
          <section key={group.title} className="mt-8">
            <h2 className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{group.title}</h2>
            <ul className="mt-3 space-y-3">
              {group.items.map((notification) => (
                <NotificationItem key={notification._id} notification={notification}
                  isRead={isRead(notification)} onOpen={handleOpen} />
              ))}
            </ul>
          </section>
        ))
      )}
```

- Lines 98–111: the tab buttons; `aria-pressed` tells screen readers which one is active.
- Line 114: nothing visible (no notifications, or Unread tab with none) → **"You're all caught up"**.
- Line 119: only groups that have items are shown (no empty "Today" heading).

### NotificationItem.jsx

<div class="code-path">src/pages/notifications/NotificationItem.jsx · 51 lines</div>

```jsx start=1
import { Bell, CalendarClock, CircleCheck, CircleX, House, Inbox, MessageSquare, Star, TrendingDown, Users } from 'lucide-react'
import { NOTIFICATION_TYPES } from '../../utils/constants'
import { timeAgo } from '../../utils/timeAgo'

const typeIcons = {
  [NOTIFICATION_TYPES.INQUIRY_REPLY]: MessageSquare,
  [NOTIFICATION_TYPES.NEW_INQUIRY]: Inbox,
  [NOTIFICATION_TYPES.LISTING_APPROVED]: CircleCheck,
  [NOTIFICATION_TYPES.LISTING_REJECTED]: CircleX,
  [NOTIFICATION_TYPES.AVAILABILITY_REMINDER]: CalendarClock,
  [NOTIFICATION_TYPES.PRICE_DROP]: TrendingDown,
  [NOTIFICATION_TYPES.DORM_AVAILABLE]: House,
  [NOTIFICATION_TYPES.ROOMMATE_REQUEST]: Users,
  [NOTIFICATION_TYPES.REVIEW_REPLY]: Star,
}

// One notification. The whole row is a button: clicking it marks it read and opens its link.
function NotificationItem({ notification, isRead, onOpen }) {
  // A type we don't know yet still shows, with a bell icon
  const Icon = typeIcons[notification.type] || Bell

  return (
    <li>
      <button
        type="button"
        onClick={() => onOpen(notification)}
        className={`flex w-full items-start gap-4 rounded-xl border p-4 text-left transition-colors sm:p-5 ${
          isRead ? 'border-neutral-200 bg-white hover:bg-neutral-50' : 'border-neutral-300 bg-neutral-100 hover:bg-neutral-200/70'
        }`}
      >
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white ring-1 ring-neutral-200">
          <Icon size={20} aria-hidden="true" />
        </span>

        <span className="min-w-0 flex-1">
          <span className="flex items-start justify-between gap-3">
            <span className={`${isRead ? 'font-medium' : 'font-bold'}`}>{notification.title}</span>
            <span className="flex shrink-0 items-center gap-2 text-xs font-semibold text-neutral-500">
              {timeAgo(notification.createdAt)}
              {!isRead && <span className="h-2.5 w-2.5 rounded-full bg-black" aria-hidden="true" />}
            </span>
          </span>
          <span className="mt-1 block text-sm text-neutral-600">{notification.message}</span>
          {!isRead && <span className="sr-only">(unread)</span>}
        </span>
      </button>
    </li>
  )
}

export default NotificationItem
```

- Lines 5–15: an icon component for each type. The keys use `[NOTIFICATION_TYPES.PRICE_DROP]` (computed keys), so the type names are written only once, in `constants.js`.
- Line 20: unknown type → bell icon, so a new type from the backend never breaks the page.
- Line 24: the whole row is a real `<button>` (keyboard and screen readers can use it).
- Unread items get a grey background, bold title and a black dot; screen readers hear "(unread)".
- `timeAgo(notification.createdAt)` writes "8h ago", "1d ago" or "Oct 20".

## States handled

| State | Code | What the user sees |
|---|---|---|
| Not logged in | `ProtectedRoute` | Sent to `/login`. |
| Loading | `isLoading` | Spinner. |
| Error | `error` | Alert + "Try again". |
| Empty / all read (Unread tab) | `visible.length === 0` | "You're all caught up". |
| Unread items | `isRead(...)` false | Grey background, bold title, dot. |
| Mark all loading / error | `isMarkingAll`, `errorMessage` | Spinner on the button / red Alert. |
| Badge | `unreadCount` | Hidden at 0, number up to 9, "9+" above. |
