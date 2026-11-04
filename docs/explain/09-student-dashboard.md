# Screen 09: Student dashboard

## File map

| File | Job |
|---|---|
| `pages/student/StudentDashboard.jsx` | The page: loads all data, shows loading/error, arranges the sections. |
| `pages/student/RecentRequests.jsx` | Last 3 requests with title, date and status badge. Each one opens its conversation. |
| `pages/student/QuickActions.jsx` | Links to search, calculator and roommates. |
| `components/ui/StatCard.jsx` | One number with a label and an icon. |
| `components/ui/Badge.jsx` | Colored status label. |
| `components/common/DormCard.jsx` | One recommended dorm, with its match badge and reasons. |
| `utils/scoreDorm.js` | Ranks the dorms, so the dashboard shows the top 3. |
| `layout/DashboardLayout.jsx`, `layout/Sidebar.jsx` | Sidebar + page. |
| `components/common/ProtectedRoute.jsx` | Only logged-in students can open `/student`. |
| `hooks/useFetch.js` | Gives `data`, `isLoading`, `error`, `refetch`. |
| `utils/constants.js` | `REQUEST_STATUSES`: status label and badge color. |
| `utils/formatDate.js` | `formatShortDate`: "Oct 25, 2026". |
| `routes/AppRoutes.jsx` | The `/student` route, for students only. |

## Flow: opening the dashboard

1. The student opens `/student` → **`AppRoutes.jsx`** → **`ProtectedRoute`** checks `user.role` → **`StudentDashboard`**.
2. **`StudentDashboard.jsx` → `useFetch(loadDashboard, [])`**: `isLoading` is true, so the `Loader` shows.
3. **`loadDashboard`** waits for **`userService.getProfile()`**, because the dorm search needs `profile.university` and the preferred cities.
4. **`Promise.all`** starts the other 6 at once: `getSavedDorms`, `getMyRequests`, `getNotifications`, `getRoommateRequests`, `getUniversities`, `getDormsForStudent`.
5. Each service answers from mock data, or from the backend through **`api.js`**.
6. **`useFetch`** saves the result, `isLoading` becomes false, and React draws the page.
7. If any request fails, `Promise.all` fails → `useFetch` sets `error` → one `Alert` with "Try again" (`refetch`).

## Key code explained

### `loadDashboard`

```js
const profile = await getProfile()
const [savedDorms, requests, notifications, roommateRequests, universities, dorms] = await Promise.all([ ... ])
return { profile, savedDorms, requests, notifications, roommateRequests, universities, dorms }
```

- `await getProfile()` comes first because the recommended dorms need the university and preferred cities.
- `Promise.all` receives a list of Promises and waits until **all** are finished. They run at the same time, so the wait is the slowest one, not the sum.
- The results come back in the **same order** as the list, so we can destructure them by position.
- With 400 ms mock answers, the page loads in about 800 ms instead of 2800 ms.

### The stats

```js
{ label: 'Active requests', value: requests.filter((item) => item.status === 'pending' || item.status === 'accepted').length, Icon: MessageSquare },
```

- These are calculated while rendering, so there is no extra state to keep up to date.
- "Active" means pending or accepted. Rejected and cancelled requests are finished.
- "Roommate requests" counts only received requests that are still pending, because those need an answer.

```jsx
{stats.map((stat) => <StatCard key={stat.label} {...stat} />)}
```

`{...stat}` passes `label`, `value` and `Icon` as separate props.

### `isProfileIncomplete`

```js
return !profile.university || !profile.major || !profile.year || !preferences?.maxBudget || !preferences?.transportMode
```

If any of these is missing, the banner appears. `?.` avoids a crash when `preferences` doesn't exist yet.

### `RecentRequests.jsx`

```js
const status = REQUEST_STATUSES.find((item) => item.value === request.status)
```

```jsx
<Badge variant={status?.badge}>{status?.label || request.status}</Badge>
```

The label and color come from `constants.js`. An unknown status still shows its raw text and the default neutral color.

## React concepts used

- **Props**: `RecentRequests requests={requests}`, `StatCard label value Icon`.
- **Spread props**: `{...stat}`.
- **Custom hook**: `useFetch` runs `loadDashboard` once; `[]` means no dependency changes it.
- **Conditional rendering**: early returns for loading and error, `&&` for the banner, a ternary for the empty states.
- **`.map` and `key`**: stats, requests, dorms and quick actions.
- **Context**: `ProtectedRoute` and `Sidebar` read the user through `useAuth`.
- **Routing**: `Link` for every link on the page.
- **async / await + `Promise.all`**: `loadDashboard`.

## 5 questions my doctor might ask

1. **Why `Promise.all` instead of awaiting each request?**
   They don't depend on each other, so running them together is much faster. The user also sees one loading state and the whole page at once.

2. **Why isn't the profile inside `Promise.all`?**
   The dorm search needs the student's university from the profile, so it must finish first.

3. **What happens if only one request fails?**
   `Promise.all` fails as a whole, so the page shows one error Alert with "Try again". I chose this because the requirement is one loading state and one error. A later version could show the sections that succeeded.

4. **Why is `DashboardLayout` inside the page and not in the route?**
   So the sidebar also shows during loading and on errors, and the student can still navigate.

5. **Are these real recommendations?**
   Yes. They are the top 3 from `rankDorms` in `utils/scoreDorm.js`, the same rules as the Recommendations page (screen 13). Without a budget in the preferences, the section shows a link to set them.
