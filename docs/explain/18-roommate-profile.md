# Screen 18: Roommate profile

## File map

| File | Job |
|---|---|
| `pages/roommates/RoommateProfile.jsx` | The page: loads everything, shows the left card, phone and email, and the sections. |
| `pages/roommates/RoommateDetails.jsx` | Bio, budget, move-in date, and the lifestyle grid. |
| `pages/roommates/MatchLists.jsx` | The "You both…" and "Differences" lists. |
| `pages/roommates/RoommateRequestAction.jsx` | The button or status, based on the request between the two students. |
| `pages/roommates/SendRequestForm.jsx` | The message form inside the Modal. |
| `components/ui/Modal.jsx` | The pop-up window. |
| `utils/matchScore.js` | `calculateMatchScore`, `isRoommateProfileReady`. |
| `services/roommateService.js` | `getRoommate`, `getRoommateRequests`, `sendRoommateRequest`. |
| `services/userService.js`, `services/universityService.js` | My profile and the universities. |
| `hooks/useFetch.js` | Loads the page and gives `errorStatus` for the 404 case. |
| `pages/student/MyRequests.jsx` | `?tab=roommate` opens the roommate tab. |
| `routes/AppRoutes.jsx` | The `/roommates/:userId` route. "Report user" opens `/report/user/:userId` (screen 20). |

## Flow: sending a request

1. The student clicks "Send roommate request" → **`RoommateRequestAction.jsx`** → `setIsModalOpen(true)`.
2. **`Modal`** opens and draws **`SendRequestForm`**.
3. They type and press Send request → **`SendRequestForm.jsx` → `handleSubmit`** checks the message isn't empty. If it is, an error shows under the box.
4. `setIsSending(true)` shows the spinner and disables the button.
5. **`roommateService.sendRoommateRequest(userId, message)`** → **`api.js`** → `POST /api/roommates/:userId/request`.
6. The answer is the new request → **`onSent`** → **`RoommateRequestAction.jsx` → `handleSent`** closes the Modal and calls the page's **`setSentRequest`**.
7. **`RoommateProfile.jsx`** renders again with `request.status === 'pending'`, so the button becomes "Request sent".
8. If sending fails, `catch` shows an `Alert` inside the Modal and the typed message stays.

## Key code explained

### `RoommateProfile.jsx`: finding the request between us

```js
const request = [...requests.sent, ...requests.received].find((item) => item.sender._id === userId || item.receiver._id === userId)
```

The other student could be the sender or the receiver, so we join both lists and look for their id. If there is none, `request` is `undefined`, which means no request yet.

### `RoommateProfile.jsx`: a sent request belongs to one student

```js
const request = sentRequest?.receiver._id === userId ? sentRequest : data.request
```

When the URL moves to another student, React keeps the same page and its state. Without this check, the "Request sent" of one student would show on every other profile. Testing found this bug.

### `RoommateRequestAction.jsx`: one status, one result

```js
if (request?.status === 'accepted') return <p className={STATUS_CLASSES}>Connected</p>
if (request?.status === 'declined') return <p className={STATUS_CLASSES}>Request declined</p>

if (request?.status === 'pending') {
  if (request.sender._id === myId) return <p className={STATUS_CLASSES}>Request sent</p>
  ...
}
```

Pending has two meanings. If I sent it, I can only wait. If the other student sent it, a link takes me to the place where I can answer. With no request at all, the button shows.

### `RoommateProfile.jsx`: phone and email

```js
const isConnected = request?.status === 'accepted'
```

They only show when connected. Otherwise a note says they are hidden. The real protection is on the server: `getRoommate` doesn't send them until a request is accepted, because anything sent to the browser can be read.

### `RoommateProfile.jsx`: a missing student

```js
if (errorStatus === 404) { ... <EmptyState title="Student not found" ... /> }
```

`useFetch` gives the error's status. A 404 means this student isn't available, so "Try again" wouldn't help and the page shows a clear message instead. Other errors show the Alert with Try again.

### `roommateService.js`: same gender, even by URL

```js
if (!roommate || roommate.gender !== mockStudent.gender) return mockError(404, 'This student was not found.')
```

A student could type another id in the URL, so this rule is also checked when loading one profile. It's a mock, and the real backend must do the same.

### `SendRequestForm.jsx`: why it's a separate component

`Modal` only draws its content while open, so the form is created each time it opens. That means a cancelled message doesn't come back.

### `RoommateDetails.jsx`: a small helper component

```jsx
function DetailBox({ label, value }) { ... }
```

Every box looks the same, so one small component draws them with different props. It's only used in this file. The list uses `<dl>`, `<dt>` and `<dd>`, the HTML tags for a label and its value.

## React concepts used

- **`useParams`**: reads `userId` from the URL.
- **`useState`**: `sentRequest`, `isModalOpen`, and the form fields.
- **`useFetch`**: loads four things with `Promise.all`, and gives `errorStatus`.
- **Lifting state up**: `onSent` passes the new request up to the page.
- **Early return**: `RoommateRequestAction` returns as soon as it knows the status.
- **Controlled input**: the message `textarea`.
- **Derived values**: `match`, `isConnected` and `firstName` are calculated on each render.
- **Fragment**: `RoommateDetails` returns two sections.
- **`ProtectedRoute`**: only students can open the page.

## 5 questions my doctor might ask

1. **When can a student see the phone and email?**
   Only after a roommate request is accepted. The server doesn't send them before that, and the page also checks the status.

2. **How does the button know what to show?**
   The page loads my sent and received requests and finds the one with this student. Its status decides: nothing, Request sent, Connected, Request declined, or a link if they sent it to me.

3. **Why does it say "Request sent" without loading again?**
   The server's answer is the new request, so it's saved in `sentRequest` and the page renders with it. No extra request is needed.

4. **What if I haven't filled in my own profile?**
   The profile still shows, but there's no match score and no Send button. A link goes to the Roommate profile tab, because the score needs both profiles.

5. **Can a student report someone?**
   Yes, "Report user" goes to `/report/user/:userId`, the Report screen (screen 20). The report goes to the admin team and stays private.
