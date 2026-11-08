# Step 04: Favorites and notifications

## File map

| File | Job |
|---|---|
| `src/routes/users.routes.js` | `GET /users/me`, `GET /users/saved`, `POST /users/saved/:dormId`. |
| `src/controllers/users.controller.js` | Calls the services and sends the answers. |
| `src/services/saved.service.js` | Saves, unsaves and lists dorms. |
| `src/services/users.service.js` | Turns a user into the profile shape the client expects. |
| `src/routes/notifications.routes.js` | The 3 notification URLs. |
| `src/controllers/notifications.controller.js` | Calls the service and sends the answers. |
| `src/services/notification.service.js` | `createNotification`, the list, and marking as read. |
| `src/services/listingView.js` | `toDorm`, reused so saved dorms have `costSummary`. |
| `scripts/seedNotifications.js` | 5 notifications for the demo student. |
| `scripts/seed.js` | Now also clears saved dorms and notifications of the seeded users. |

## Flow: pressing the heart on a dorm

1. The student presses the heart → **`client/src/hooks/useSavedDorms.js` → `toggleSave`** → **`userService.toggleSaveDorm`** → `POST /api/users/saved/:dormId`.
2. **`users.routes.js`**: **`auth`** checks the token and sets `req.user`. **`requireRole('student')`** answers 403 for anyone else.
3. **`users.controller.js` → `toggleSavedDorm`** calls the service with the student's id and the dorm's id.
4. **`saved.service.js` → `toggleSavedDorm`**: **`toObjectId`** answers 400 if the id is wrong.
5. `deleteOne` on `wishlists` tries to remove it. If it removed one, the answer is `{ saved: false }`.
6. Otherwise **`findApprovedListingById`** checks the dorm exists (404 if not), and `insertOne` saves it.
7. The answer is `{ saved: true }`, and the client fills the heart.

## Key code explained

### `saved.service.js`: a toggle in two steps

```js
const { deletedCount } = await wishlists.deleteOne({ student: studentId, listing: listingId })
if (deletedCount === 1) return { saved: false }
```

Deleting first answers "was it saved?" and removes it in one step. If nothing was deleted, it wasn't saved, so we add it. The student's id comes from the token, so nobody can change someone else's list.

### The unique index

`{ student: 1, listing: 1 }` is unique in Compass. If two clicks arrive together, the database refuses the second insert, and `errorHandler` answers 409 instead of creating a duplicate.

### `saved.service.js`: keeping the order

```js
const listing = listings.find((candidate) => candidate._id.equals(item.listing))
if (listing) dorms.push(toDorm(listing, keyMaps))
```

`$in` returns listings in any order, so each saved item finds its own listing. That keeps the oldest-first order the Wishlist needs for "Recently saved". `.equals` compares ObjectIds, because `===` would compare two different objects. A dorm that is no longer approved is left out.

### `notification.service.js`: a helper for other services

```js
export async function createNotification(userId, type, title, message, link) {
```

It has no route of its own. Later, for example, the requests service will call it when an owner replies. `type` must be allowed by the Compass rules.

### `notification.service.js`: two reads at once

```js
const [notifications, unreadCount] = await Promise.all([
  getNotificationsCollection().find(filter).sort({ createdAt: -1 }).limit(MAX_NOTIFICATIONS).toArray(),
  countUnreadNotifications(userId),
])
```

The list stops at 50 and may show only unread ones, but `unreadCount` always counts them all. So the bell stays correct even with 60 unread.

### `notification.service.js`: only my own

```js
{ _id: toObjectId(notificationId), user: userId },
```

The filter needs both the notification's id **and** my id. Someone else's notification simply isn't found, so they get a 404 and can't even learn that it exists.

### `notifications.routes.js`: one line for all

```js
router.use(auth)
```

Every route below this line needs a login. It's shorter than repeating `auth` three times.

### `users.service.js`: the profile shape

```js
const { studentProfile, ownerProfile, ...fields } = user
...
university: studentProfile.campus,
preferences: { maxBudget: studentProfile.budgetMax, ... },
```

The database groups student data in `studentProfile`, but the client expects `university`, `preferences` and `roommateProfile`. `...fields` is everything else. `req.user` already has no password hash, because `auth` used `toPublicUser`. This route was added because screen 14 needs the student's university to show distances.

## 5 questions my doctor might ask

1. **How does the server know which student pressed the heart?**
   From the login token. `auth` loads the user and sets `req.user`, and the service only uses `req.user._id`. The client never sends a student id, so it can't pretend to be someone else.

2. **Why a separate `wishlists` collection and not a list inside the user?**
   Each save is one small document with its own date, and the unique index stops duplicates. It's also easy to search both ways: all dorms of a student, or all students who saved a dorm.

3. **Why 404 and not 403 for someone else's notification?**
   A 403 would confirm that the notification exists. With a 404, the answer is the same as for an id that doesn't exist.

4. **What happens to a saved dorm when an admin hides it?**
   The saved document stays, but the dorm isn't listed, because students only see approved listings. If it's approved again, it comes back.

5. **How does the bell update without websockets?**
   Live updates are out of scope. `NotificationBell` asks for the count on every page change, and the Notifications page updates it straight away after marking something read.
