# Screens 09–20: shared pieces

This task built no pages. It prepared what the student screens (09–20) will use.

## File map

| File | Job |
|---|---|
| `services/endpoints.js` | All the student-feature URLs (`USER_`, `REQUEST_`, `ROOMMATE_`, `REPORT_ENDPOINTS`, `DORM_ENDPOINTS.REVIEWS`). |
| `services/userService.js` | `getProfile`, `updateProfile`, `updatePreferences`, `updateRoommateProfile`, `changePassword`, plus the saved-dorm functions. |
| `services/requestService.js` | `sendRequest`, `getMyRequests`, `getRequest`, `sendMessage`, `cancelRequest`. |
| `services/roommateService.js` | `getRoommates`, `getRoommate`, `sendRoommateRequest`, `getRoommateRequests`, `respondToRoommateRequest`. |
| `services/reviewService.js` | `getReviews`, `createReview`. |
| `services/reportService.js` | `createReport`. |
| `utils/mockData.js` | Fake student, 5 requests with messages, 8 roommates, 3 roommate requests, 6 reviews. |
| `utils/constants.js` | `TRANSPORT_MODES`, `SLEEP_SCHEDULES`, `STUDY_HABITS`, `REPORT_REASONS`, `REQUEST_STATUSES`. |
| `components/ui/Badge.jsx` | Small colored status label. |
| `components/ui/Tabs.jsx` | A row of buttons where one is active. |
| `components/ui/Modal.jsx` | A popup window built on the browser's `<dialog>`. |
| `components/ui/StarRating.jsx` | Stars to read (no `onChange`) or to choose (with `onChange`). |
| `layout/Sidebar.jsx` | Student links, active link in black, drawer on phones. |
| `layout/DashboardLayout.jsx` | Sidebar + page; `min-w-0` stops wide content from pushing the page sideways. |
| `routes/AppRoutes.jsx` | "Coming soon" pages for the sidebar links that have no screen yet. |

## Flow: cancelling a request (how a future screen will use these pieces)

1. **Requests page (not built yet)**: the student clicks "Cancel", and `isOpen` becomes true.
2. **`Modal.jsx` → `useEffect`**: `isOpen` is true, so it calls `dialog.showModal()`.
3. The student confirms → the page calls **`requestService.js` → `cancelRequest(requestId)`**.
4. **Mock mode**: it finds the request in `mockRequests`. If the status is not `pending`, it returns `mockError(400, 'Only pending requests can be cancelled.')`. Otherwise it sets `cancelled` and returns `mockResponse(...)` after 400 ms.
5. **Real mode**: `api.js` sends `PATCH /api/requests/:id/cancel` with the token.
6. The page shows the new status with **`Badge`**, using the color from **`REQUEST_STATUSES`** in `constants.js`.
7. A failure goes to `catch` → **`getErrorMessage`** → a red `Alert`.

## Key code explained

### `requestService.js`: adding dorm info

```js
function withDormInfo(request) {
  return { ...request, dorm: mockDorms.find((dorm) => dorm._id === request.dormId) }
}
```

Mock requests only store `dormId`. The contract says the answer includes dorm info, so this copies the request (`...request`) and adds the matching dorm.

### `roommateService.js`: hiding contact details

```js
const publicFields = { ...roommate }
delete publicFields.phone
delete publicFields.email
return publicFields
```

We copy first, so the mock data keeps the phone and email for when a request is accepted. `getRoommate` returns the full object only if an accepted request exists.

### `reviewService.js`: the two review rules

```js
const hasAcceptedRequest = mockRequests.some((request) => request.dormId === dormId && request.status === 'accepted')
if (!hasAcceptedRequest) return mockError(403, '...')
```

`some` answers "is at least one item like this?". The first rule needs an accepted request; the second rule (`alreadyReviewed`) allows one review per dorm.

### `Modal.jsx`: opening the real dialog

```js
const dialogRef = useRef(null)

useEffect(() => {
  const dialog = dialogRef.current
  if (isOpen && !dialog.open) dialog.showModal()
  if (!isOpen && dialog.open) dialog.close()
}, [isOpen])
```

- `showModal()` and `close()` are browser functions on the real element, and `useRef` gives us that element.
- The effect runs whenever `isOpen` changes, so the parent only changes a prop.
- `<dialog>` keeps focus inside, closes with Esc and returns focus to the button that opened it, so we don't write that ourselves.

```js
if (event.target === event.currentTarget) onClose()
```

A click on the dark background lands on the `<dialog>` itself. A click on the content lands on an element inside it, so it doesn't close.

### `StarRating.jsx`: one component, two modes

```js
if (!onChange) { /* read-only stars */ }
```

No `onChange` means nobody can change the value, so it only draws stars. With `onChange` it uses real radio inputs (hidden with `sr-only`), so the keyboard and screen readers work. `name` keeps the group separate when a form has several ratings.

### `Sidebar.jsx`: one list, two looks

```js
isDrawerOpen ? 'translate-x-0' : 'invisible -translate-x-full'
```

On phones the sidebar sits off-screen to the left. `invisible` stops the Tab key from reaching hidden links. `md:visible md:translate-x-0` overrides both from 768 px up, so desktop always shows it. Clicking a link calls `closeDrawer`.

### `constants.js`: `TRANSPORT_MODES`

```js
{ value: 'service', label: 'Service taxi', speedKmh: 25, farePerTrip: 1.5, costPerKm: 0 }
```

Time = distance ÷ `speedKmh`. Cost = `farePerTrip` for each trip, or `costPerKm` × distance for an own car. The commute screen will use these with `getDistanceKm`.

## React concepts used

- **Props**: `Badge variant`, `Tabs activeTab / onChange`, `Modal isOpen / onClose`. The parent decides, the component draws.
- **`children`**: the content inside `Modal` and `Badge`.
- **`useState`**: `isDrawerOpen` in `Sidebar`.
- **`useEffect`**: `Modal` connects the `isOpen` prop to the real dialog.
- **`useRef`**: `Modal` holds the real `<dialog>` element. It is not on the `CLAUDE.md` hook list; `VerifyEmail` uses it too.
- **Conditional rendering**: `{isOpen && ...}` in `Modal`, the early `return` in `StarRating`.
- **`.map` and `key`**: tabs, stars and sidebar links.
- **Fragment**: `Sidebar` returns the top bar, background and `<aside>` without an extra wrapper.
- **Async / Promises**: every service returns a Promise; mock mode only adds a 400 ms delay.

## 5 questions my doctor might ask

1. **Why use `<dialog>` for the modal and not a `div`?**
   The browser already handles focus, Esc and the background. With a `div` I would have to write all of that myself and could get accessibility wrong.

2. **Is a mock rule like "only pending can be cancelled" real security?**
   No. It only makes the demo behave like the real API. The backend must check every rule again, because a user can change anything in the browser.

3. **Why are phone and email hidden from the roommate profile?**
   For privacy: contact details appear only after both students agree. The backend must remove them, because hiding them only in the front end would still send them over the network.

4. **Why are `TRANSPORT_MODES` in `constants.js`?**
   `CLAUDE.md` says all fixed lists live there. If a fare changes, I edit one line and every screen uses the new value. The fares are estimates, and the page must say so.

5. **Why do the sidebar and the Tabs use a black active item?**
   The design has one accent color, black, so the active item is clear everywhere. Only status badges and alerts use other colors, because color carries meaning there.
