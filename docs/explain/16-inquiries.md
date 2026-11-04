# Screen 16: Inquiries / messages

## File map

| File | Job |
|---|---|
| `pages/student/MyRequests.jsx` | The page: title, the two tabs, reads the request id from the URL. |
| `pages/student/requests/DormRequests.jsx` | Dorm tab: loads the list, filters by status, places the list and the thread. |
| `pages/student/requests/RequestListItem.jsx` | One row: photo, title, last message, date, status. |
| `pages/student/requests/RequestThread.jsx` | One conversation: loads it, header, Refresh, joins the other parts. |
| `pages/student/requests/ThreadMessages.jsx` | The bubbles, and scrolling to the bottom. |
| `pages/student/requests/MessageForm.jsx` | The text box and Send. |
| `pages/student/requests/AcceptedInfo.jsx` | Owner's phone and "Write a review", when accepted. |
| `pages/student/requests/CancelRequest.jsx` | The Cancel button and its confirm Modal. |
| `pages/student/requests/RoommateRequests.jsx` | Roommate tab: Received and Sent lists. |
| `pages/student/requests/RoommateRequestCard.jsx` | One roommate request: Accept / Decline, status, phone numbers. |
| `services/requestService.js` | `getMyRequests`, `getRequest`, `sendMessage`, `cancelRequest`. |
| `services/roommateService.js` | `getRoommateRequests`, `respondToRoommateRequest`. |
| `utils/constants.js` | `REQUEST_STATUSES`, `ROOMMATE_REQUEST_STATUSES`. |
| `utils/timeAgo.js`, `utils/formatDate.js` | "4d ago" and "Oct 29, 2026". |
| `routes/AppRoutes.jsx` | `/student/requests/:requestId?`. "Write a review" goes to screen 19, `/dorms/:id/review`. |

## Flow: sending a message

1. The student types → **`MessageForm.jsx`** saves it in `text` on each key (controlled input).
2. They press Send → **`handleSubmit`** checks the text isn't empty. If it is, `textError` shows under the input.
3. `setIsSending(true)` shows the spinner and disables the button.
4. **`requestService.sendMessage(requestId, text)`** → **`api.js`** → `POST /api/requests/:id/messages`. The answer is the new message.
5. `setText('')` empties the box and **`onSent(message)`** calls **`RequestThread.jsx` → `handleSent`**.
6. `setSentMessages` adds it, so `messages` has one more item and React draws the new bubble.
7. **`ThreadMessages.jsx`**: `messages.length` changed, so `useEffect` scrolls to the bottom.
8. `handleSent` also calls `onChange()`, which is the list's `refetch`, so the preview on the left updates.
9. If sending fails, `catch` shows an `Alert` and the typed text stays in the box.

## Key code explained

### One route, two layouts

```jsx
<Route path="/student/requests/:requestId?" element={...} />
```

The `?` makes the id optional, so the same page handles both URLs and keeps its state.

```jsx
<section className={`... ${requestId ? 'hidden lg:block' : ''}`}>
```

With an id in the URL, the list is hidden on phones but shown on desktop (`lg:`). The thread does the opposite. So on a phone the conversation looks like its own page, and on desktop it's the right panel.

### `MyRequests.jsx`: opening the roommate tab from a link

```js
const [activeTab, setActiveTab] = useState(searchParams.get('tab') === ROOMMATE_TAB ? ROOMMATE_TAB : DORM_TAB)
```

The Roommate profile page (screen 18) and the roommate notification link to `/student/requests?tab=roommate`, so the page reads the starting tab from the URL.

### `RequestThread.jsx`: new messages without duplicates

```js
const isOnServer = (sent) => request.messages.some((message) => message.createdAt === sent.createdAt && message.text === sent.text)
const messages = [...request.messages, ...sentMessages.filter((sent) => !isOnServer(sent))]
```

Messages sent here are added at the end. After Refresh, the server's list already has them, so the filter drops them and nothing shows twice.

### `DormRequests.jsx`: starting a new thread

```jsx
<RequestThread key={requestId} requestId={requestId} onChange={refetch} />
```

When the `key` changes, React creates a new component. So a half-typed message or the sent list can't move to another conversation.

### `DormRequests.jsx`: keeping the list on screen

```js
if (isLoading && !requests) return ...
```

`useFetch` keeps the old data while reloading. The loader only shows the first time, so sending a message doesn't make the list flash.

### `ThreadMessages.jsx`: scroll to the bottom

```js
const boxRef = useRef(null)

useEffect(() => {
  boxRef.current.scrollTop = boxRef.current.scrollHeight
}, [messages.length])
```

`useRef` gives us the real element, which React state can't do. `scrollTop` is how far it's scrolled and `scrollHeight` is its full height, so setting one to the other goes to the end. `[messages.length]` runs this only when a message is added.

### `CancelRequest.jsx`: confirm first

```js
await cancelRequest(requestId)
setIsModalOpen(false)
onCancelled()
```

Cancelling can't be undone, so the Modal asks first. `RequestThread` then sets `isCancelled`, so the badge and the form change straight away, and the list reloads.

### `RoommateRequestCard.jsx`: who is who

```js
const me = isReceived ? currentRequest.receiver : currentRequest.sender
const otherStudent = isReceived ? currentRequest.sender : currentRequest.receiver
```

If I received the request, the other student sent it, and the opposite for one I sent. The same card works for both lists.

```js
setCurrentRequest(await respondToRoommateRequest(currentRequest._id, answer))
```

The server's answer replaces the request, because an accepted one also has both phone numbers.

### `roommateService.js`: phone numbers stay private

```js
if (request.status !== 'accepted') return request
```

This is the mock, doing what the backend must do: a phone is only sent after the request is accepted.

## React concepts used

- **`useParams`**: reads the request id from the URL.
- **`useState`**: active tab, status filter, sent messages, form text, modal open.
- **`useEffect` + `useRef`**: scroll to the bottom. `useRef` is not in my usual list, and it's needed because scrolling needs the real element.
- **`useFetch`**: the list, one thread, and the roommate requests.
- **`key`**: a new thread for each request.
- **Lifting state up**: `onChange`, `onSent` and `onCancelled` tell the parent something happened.
- **Controlled input**: the message box.
- **Fragment**: `CancelRequest` returns the button and the Modal together.
- **Conditional rendering**: Cancel only when pending, phone only when accepted, form only when not closed.

## 5 questions my doctor might ask

1. **Is this live chat?**
   No, live chat is out of scope. The page loads messages when opened, and the Refresh button loads them again. New messages from the owner only appear after Refresh.

2. **How does the same screen work as a panel and as a page?**
   There is one route with an optional id. Tailwind's `hidden lg:block` decides which part shows at each screen size, so no code is repeated.

3. **Why does the list reload after sending a message?**
   So the preview and the order stay correct. The old list stays on screen while it reloads, so nothing flashes.

4. **Why can't the student message on a rejected or cancelled request?**
   The conversation is finished, so the form is replaced by a short note. The old messages stay readable.

5. **When does the student see phone numbers?**
   Only after acceptance. The owner's phone appears on an accepted dorm request, and both phones appear on an accepted roommate request. The backend must follow the same rule, because anything sent to the browser can be read.
