# Step 06: Requests (inquiries)

## File map

| File | Job |
|---|---|
| `src/routes/requests.routes.js` | The 5 URLs, with their login, role and validation steps. |
| `src/controllers/requests.controller.js` | Calls the service and sends the answer. |
| `src/services/requests.service.js` | The rules: who can see, write, cancel and accept. |
| `src/services/requestView.js` | Joins an inquiry with its dorm, messages and owner. |
| `src/services/notification.service.js` | New `notifySafely`, used for every notification here. |
| `src/routes/users.rules.js` | `isDateFromToday`, shared with the roommate profile. |
| `scripts/acceptRequest.js` | Temporary: accepts a request until the owner screens exist. |
| `scripts/seed.js` | Now also clears the seeded users' requests and messages. |

## Flow: a student sends a request

1. **`client/.../RequestForm.jsx` → `handleSubmit`** → **`requestService.sendRequest`** → `POST /api/requests`.
2. **`requests.routes.js`**: `auth` sets `req.user`, and `requireRole('student')` answers 403 for anyone else.
3. **`createRules`** and **`validate`** answer 400 for a bad dorm id, a short message or a past date.
4. **`requests.controller.js` → `createRequest`** calls the service with the student and the body.
5. **`requests.service.js` → `createRequest`**: **`findApprovedListingById`** answers 404 if the dorm isn't approved.
6. **`saveInquiry`** answers 409 if a request is active. Otherwise it creates one, or reopens a closed one.
7. **`insertMessage`** saves the text in the `messages` collection.
8. **`notifySafely`** tells the owner. If this fails, it's only logged.
9. **`requestView.js` → `toClientRequests`** builds the answer, and the controller sends 201.

## Key code explained

### `requests.service.js`: asking again

```js
if (existing && !CLOSED_STATUSES.includes(existing.status)) {
  throw new AppError('You already sent a request for this dorm.', 409)
}
if (existing) {
  const changes = { status: 'pending', moveInDate, lastMessageAt: now, updatedAt: now }
```

The unique index in Compass allows one inquiry per student and dorm, ever. But a student who cancelled should be able to ask again. So a cancelled or rejected inquiry is reopened, and its old messages stay.

### `requests.service.js`: two clicks at once

```js
if (error.code === DUPLICATE_KEY_CODE) throw new AppError('You already sent a request for this dorm.', 409)
```

Two clicks could both pass the first check. The unique index stops the second one, and this turns that into the same clear message.

### `requests.service.js`: who can see a request

```js
const isParticipant = inquiry && (inquiry.student.equals(user._id) || inquiry.owner.equals(user._id))
if (!isParticipant) throw new AppError(NOT_FOUND, 404)
```

ObjectIds are objects, so `===` would be false, and `.equals` compares their values. Others get the same 404 as for a missing id, so they can't learn that it exists.

### `requestView.js`: the owner's phone

```js
phone: inquiry.status === 'accepted' ? owner?.phone || owner?.ownerProfile?.phone : undefined
```

Hiding it in the browser wouldn't be enough, because anyone can read the network response. So the server doesn't send it until the request is accepted. `undefined` fields don't appear in the JSON.

### `requestView.js`: one query for many

```js
getMessagesCollection().find({ conversationType: 'inquiry', conversation: { $in: inquiries.map((item) => item._id) } })
```

`$in` loads the messages of all the requests in one query, instead of one query per request. The code then gives each request its own messages with `filter`.

### `requests.service.js`: the other side

```js
const isFromStudent = inquiry.student.equals(user._id)
const receiver = isFromStudent ? inquiry.owner : inquiry.student
```

Whoever writes, the other person gets the notification. The owner's link goes to `/owner` for now, until the owner screens exist.

### `notification.service.js`: don't fail the real work

```js
export async function notifySafely(userId, type, title, message, link) {
  try {
    await createNotification(userId, type, title, message, link)
  } catch (error) {
    console.error(`Could not create the notification "${title}": ${error.message}`)
  }
}
```

By this point the message is already saved. If the notification fails, the student shouldn't see an error for something that worked.

### `requests.routes.js`: the order of the routes

```js
router.get('/my', ...)
router.get('/:id', ...)
```

Express tries routes from top to bottom. If `/:id` came first, "my" would be read as an id.

## 5 questions my doctor might ask

1. **Why are messages in a separate collection?**
   A MongoDB document has a size limit, and conversations keep growing. A separate collection also lets one message be added without rewriting the whole inquiry, and it's your ERD's design.

2. **Is this live chat?**
   No, live chat is out of scope. Messages are saved and read on request, and the other person gets a notification. Pressing Refresh loads new ones.

3. **Why can't a student write on a rejected request?**
   The conversation is closed. The server checks this too, because hiding the form in the client wouldn't stop a direct request.

4. **Why reopen a request and not create a new one?**
   The unique index allows one per student and dorm, and that also protects reviews, which use the inquiry. Reopening keeps the history in one place.

5. **Why is `acceptRequest.js` a script?**
   Owner screens aren't built yet, but the demo needs accepted requests. The logic is in the service as `acceptRequest`, so the owner screens can call it later and the script can be deleted.
