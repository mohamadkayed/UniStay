# Step 05: User profile

## File map

| File | Job |
|---|---|
| `src/routes/users.routes.js` | The profile URLs, each with its login, role and validation steps. |
| `src/routes/users.rules.js` | The validation rules, matching the client's forms. |
| `src/controllers/users.controller.js` | Calls the service and sends the updated user. |
| `src/services/users.service.js` | Saves each part and turns a user into the client's shape. |
| `src/middleware/rateLimiters.js` | `changePasswordLimiter`: 10 attempts per 15 minutes. |
| `src/middleware/errorHandler.js` | A clear message when the Compass rules refuse a document. |
| `src/routes/requests.routes.js`, `src/services/requests.service.js` | `GET /requests/my`, which the dashboard needs. |
| `src/routes/roommates.routes.js`, `src/services/roommates.service.js` | `GET /roommates/requests`, which the dashboard needs. |

## Flow: saving housing preferences

1. The student presses Save → **`client/.../HousingPreferences.jsx` → `handleSubmit`** → **`userService.updatePreferences`** → `PUT /api/users/me/preferences`.
2. **`users.routes.js`**: **`auth`** checks the token and sets `req.user`.
3. **`requireRole('student')`** answers 403 for anyone else.
4. **`users.rules.js` → `preferencesRules`** and **`validate.js` → `validate`** answer 400 if a field is wrong.
5. **`users.controller.js` → `updateMyPreferences`** calls the service.
6. **`users.service.js` → `updatePreferences`**: **`keysToIds`** turns `'wifi'` into its id, and answers 400 for an unknown value.
7. **`saveChanges`** runs `findOneAndUpdate` on `users`, which returns the updated document.
8. **`getProfile`** turns it into the client's shape, without the password hash, and the controller sends it.

## Key code explained

### `users.service.js`: only allowed fields

```js
export async function updateProfile(user, { fullName, phone, gender, university, major, year }) {
  const changes = { fullName, phone, gender }
```

The function takes only these fields from the body. So sending `role: 'admin'` or `email` does nothing, because nothing ever reads them. This is safer than saving `req.body` and trying to remove the dangerous fields.

### `users.service.js`: changing one field inside an object

```js
changes['studentProfile.major'] = major
```

The dot means "only `major` inside `studentProfile`". Saving a whole `studentProfile` object would erase the budget and everything else in it.

### `users.service.js`: the role decides

```js
if (user.role === 'student') {
```

Owners don't have a university or major, so those are ignored for them. The rules use the same idea:

```js
body('university').if(isStudent).isString().isMongoId().withMessage('Choose your university'),
```

### `users.service.js`: saving and answering

```js
const user = await getUsersCollection().findOneAndUpdate({ _id: userId }, update, { returnDocument: 'after' })
return getProfile(toPublicUser(user))
```

`returnDocument: 'after'` gives back the document after the change. `toPublicUser` removes the password hash, and `getProfile` builds the client's shape.

### `users.rules.js`: answers needed only sometimes

```js
const roommateAnswer = (name, isValid, message) => body(name).custom((value, { req }) => {
  if (!value && req.body.lookingForRoommate !== true) return true
  return isValid(value)
}).withMessage(message)
```

While looking for a roommate, every answer is required. With the toggle off, an empty answer is fine, but a wrong one like `cleanliness: 99` is still refused.

### `users.service.js`: empty values are removed

```js
if (value === null) fieldsToRemove[field] = ''
else changes[field] = value
```

With the toggle off and an empty form, the client sends `cleanliness: 0` and `sleepSchedule: ''`, and the database rules refuse those. So an empty value goes in `$unset`, which removes the field, and anything else goes in `$set`.

### `users.service.js`: the password

```js
const { passwordHash } = await findUserById(user._id)
const isCorrect = await bcrypt.compare(currentPassword, passwordHash)
if (!isCorrect) throw new AppError('Your current password is incorrect.', 400)
```

`req.user` has no hash, on purpose, so we read it again. Asking for the current password means that someone using a forgotten open session can't change it.

### `users.rules.js`: strict types

```js
const isNumber = (value) => typeof value === 'number'
```

The client sends real numbers and booleans, so the server asks for exactly that. `'500'` or `['500']` is refused instead of being guessed at.

### `errorHandler.js`: when Compass refuses

```js
if (error.code === DOCUMENT_VALIDATION_CODE) return { status: 500, message: 'This could not be saved because the database rules refused it.' }
```

MongoDB uses code 121 when a document breaks the `$jsonSchema` rules. Its own message is confusing, so the user sees this one, and the details go to the server's log. It's a 500 because our validation should have caught it: the two sets of rules disagree.

### `requests.service.js`: phone only when accepted

```js
owner: { fullName: owner?.fullName, phone: inquiry.status === 'accepted' ? owner?.phone : undefined },
```

The server decides what leaves it, so the phone is never sent before acceptance. `undefined` fields don't appear in the JSON.

## 5 questions my doctor might ask

1. **How do you stop a student from making themselves an admin?**
   The service only reads a fixed list of fields from the body, and `role` isn't on it. The test sends `role: 'admin'`, `email` and `passwordHash`, and none of them change.

2. **Why validate on the server if the client already does?**
   Anyone can send a request without using our forms. The client's checks are for a good experience, and the server's are for safety.

3. **Why is `email` not editable?**
   It's the login, and it was verified by email. Changing it safely would need a new verification, which is out of scope.

4. **Why does the client send `university`, but the database store `campus`?**
   The client's list has one row per campus, so the id it sends is a campus id. The service translates the name both ways.

5. **Does changing the password log out other devices?**
   Not yet. JWTs aren't stored on the server, so an old token works until it expires, up to 7 days. Fixing it needs a new field, like `passwordChangedAt`, checked in `auth.js`.
