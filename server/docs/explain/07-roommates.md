# Step 07: Roommates

## File map

| File | Job |
|---|---|
| `src/routes/roommates.routes.js` | The 5 URLs, with their login, role and validation steps. |
| `src/controllers/roommates.controller.js` | Calls the service and sends the answer. |
| `src/services/roommates.service.js` | The rules: who appears, who can ask, who can answer. |
| `src/services/roommateView.js` | Decides which fields leave the server. |
| `src/services/users.service.js` | `toRoommateProfile`, shared with `GET /users/me`. |
| `src/models/roommateRequests.model.js` | `findActiveRequestBetween`. |
| `scripts/seedRoommates.js` | 8 more students with roommate profiles. |

The match score isn't here. It stays in `client/src/utils/matchScore.js`, as the project contract says.

## Flow: sending a roommate request

1. The student presses Send request → **`client/.../SendRequestForm.jsx` → `handleSubmit`** → **`roommateService.sendRoommateRequest`** → `POST /api/roommates/:userId/request`.
2. **`roommates.routes.js`**: `auth` sets `req.user`, and `requireRole('student')` answers 403 for anyone else.
3. **`requestRules`** and **`validate`** answer 400 if the message is empty or too long.
4. **`roommates.controller.js` → `sendRequest`** calls the service.
5. **`roommates.service.js` → `sendRequest`**: **`toObjectId`** checks the id, and asking yourself answers 400.
6. **`findUserById`** and **`isVisibleStudent`** answer 404 if the other student is hidden from me.
7. **`findActiveRequestBetween`** answers 409 if a pending or accepted request exists, in either direction.
8. `insertOne` saves it in `roommateRequests`, and **`notifySafely`** tells the receiver.
9. **`roommateView.js` → `toClientRequests`** builds the answer, with no phone numbers yet.

## Key code explained

### `roommates.service.js`: who appears

```js
const filter = {
  _id: { $ne: me._id },
  role: 'student',
  status: 'active',
  gender: me.gender,
  'studentProfile.lookingForRoommate': true,
}
```

`$ne` means "not equal", which excludes me. `me.gender` comes from the database, not the request, so sending `?gender=male` changes nothing.

### `roommateView.js`: choosing fields, not removing them

```js
return {
  _id: user._id,
  fullName: getFirstName(user.fullName),
  gender: user.gender,
  university: profile.campus,
  major: profile.major,
  year: profile.year,
  roommateProfile: toRoommateProfile(profile),
}
```

The answer is built from a short list, so a new private field in the database could never leak by accident. The field is still called `fullName` because the client reads that name, but here it holds only the first name.

### `roommates.service.js`: hidden from other genders

```js
function isVisibleStudent(me, user) {
  return user && !user._id.equals(me._id) && user.role === 'student' && user.status === 'active' && user.gender === me.gender
}
```

A student could type another id in the URL, so the same-gender rule is checked here too. The answer is 404, so they can't even learn that the student exists.

### `roommates.service.js`: the status

```js
if (!request) return 'none'
if (request.status === 'accepted') return 'accepted'
return request.sender.equals(myId) ? 'sent' : 'received'
```

A pending request means different things to each side: "sent" for the one who asked, and "received" for the other.

### `roommateRequests.model.js`: a declined request doesn't block

```js
status: { $in: ['pending', 'accepted'] },
```

Only these two count as active. So after a decline, the status goes back to "none" and the API allows asking again.

### `roommateView.js`: sharing only after acceptance

```js
if (!isAccepted) return { _id: user?._id, fullName: getFirstName(user?.fullName) }
return { _id: user?._id, fullName: user?.fullName, phone: user?.phone }
```

Before acceptance there's only a first name. After it, each student gets the other's full name and phone. The server enforces this, because anything sent to the browser can be read.

### `roommates.service.js`: only the receiver answers

```js
if (!request || !(request.sender.equals(me._id) || request.receiver.equals(me._id))) throw new AppError('This roommate request does not exist.', 404)
if (!request.receiver.equals(me._id)) throw new AppError('Only the student who received this request can answer it.', 403)
```

A stranger gets 404. The sender already knows the request exists, so they get a clearer 403. Otherwise someone could accept their own request and get the other student's phone.

### `roommates.routes.js`: the order of the routes

```js
router.get('/requests', ...)
router.get('/:userId', ...)
```

`/requests` comes first, or Express would read "requests" as a user id.

### `seedRoommates.js`: working with both sets of rules

```js
const allowed = users?.options?.validator?.$jsonSchema?.properties?.studentProfile?.properties?.habits?.properties?.sleepSchedule?.enum
return !allowed || allowed.includes('early_bird')
```

The seed reads your Compass rules. Until `docs/schema-fixes/users.json` is pasted, `early_bird` is refused, so every seeded student gets `flexible` and the seed still works. `?.` stops safely if a part is missing.

## 5 questions my doctor might ask

1. **Why is the match score calculated in the client?**
   The project contract says so. The client already has my profile and the other student's, and the rule is simple to explain in one file.

2. **Why same gender only?**
   Roommates share a bedroom, and dorms in Lebanon are mostly boys-only or girls-only. The server applies it from the logged-in user, so it can't be bypassed from the browser.

3. **How are phone numbers protected?**
   The list and profile answers never include them until a request is accepted. The server builds each answer from a list of allowed fields.

4. **Can I send a second request to the same student?**
   Not while one is pending or accepted, in either direction, which gives a 409. After a decline, the API allows it.

5. **Why does `/roommates/:userId` hide someone who stopped looking?**
   They chose not to appear anymore. The exception is someone you already have a request with, so an accepted roommate's contact details stay reachable.
