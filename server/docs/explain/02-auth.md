# Step 02: Auth

## File map

| File | Job |
|---|---|
| `src/routes/auth.routes.js` | The 7 URLs, with their rate limits and validation rules. |
| `src/controllers/auth.controller.js` | Reads the request, calls the service, sends the answer. |
| `src/services/auth.service.js` | The real work: hashing, tokens, statuses, emails. |
| `src/middleware/auth.js` | Reads the Bearer token, loads the user, sets `req.user`. |
| `src/middleware/requireRole.js` | Allows only some roles, like `requireRole('student', 'owner')`. |
| `src/middleware/rateLimiters.js` | 10 attempts per 15 minutes on the sensitive routes. |
| `src/utils/generateToken.js` | Creates the login token (JWT) with `{ id, role }`. |
| `src/utils/sendEmail.js` | Sends the email, or prints it if there's no SMTP in `.env`. |
| `src/models/users.model.js` | `findUserByEmail`, `findUserById`, `toPublicUser`. |
| `src/models/authTokens.model.js` | `useToken` finds a link's token and marks it used. |
| `src/utils/AppError.js`, `src/middleware/errorHandler.js` | Now also carry a `code` like `EMAIL_NOT_VERIFIED`. |

## Flow: logging in

1. The client sends `POST /api/auth/login` with `{ email, password }`.
2. **`auth.routes.js`**: `loginLimiter` counts the attempt. After 10 in 15 minutes it answers 429.
3. **`auth.routes.js`**: `loginRules` check the fields, and **`validate.js` → `validate`** answers 400 if they're wrong.
4. **`auth.controller.js` → `login`** calls the service with `req.body`.
5. **`auth.service.js` → `loginUser`** calls **`users.model.js` → `findUserByEmail`**, which queries the `users` collection.
6. `bcrypt.compare` checks the password. If the email or the password is wrong, it throws `AppError('Invalid email or password', 401)`.
7. If `status` is `unverified`, it throws a 403 with `code: 'EMAIL_NOT_VERIFIED'`. The client's Login page shows "Your email is not verified yet".
8. **`generateToken.js` → `generateToken`** signs the JWT.
9. The controller sends `{ token, user }`. The client saves them in **`AuthContext`** and goes to the dashboard.

Any `throw` goes straight to **`errorHandler.js`**, which sends the JSON answer.

## Key code explained

### `auth.service.js`: never store the real link

```js
const token = randomBytes(32).toString('hex')
...
tokenHash: hashToken(token),
```

`randomBytes` makes a value nobody can guess. The email gets the real token, and the database gets only its SHA-256 hash. So if someone reads the database, they still can't use the links. When the link comes back, we hash it again and search for that hash.

### `authTokens.model.js`: a link works once

```js
return getAuthTokensCollection().findOneAndUpdate(
  { tokenHash, type, usedAt: null, expiresAt: { $gt: now } },
  { $set: { usedAt: now, updatedAt: now } },
)
```

The filter means: the right token, the right type, not used, not expired. MongoDB finds it and marks it used in **one step**. If we found it first and updated it later, two requests at the same moment could both use it. If nothing matches, the answer is `null`.

### `auth.service.js`: passwords

```js
passwordHash: await bcrypt.hash(password, SALT_ROUNDS),
```

```js
const isPasswordCorrect = await bcrypt.compare(password, user?.passwordHash || FAKE_PASSWORD_HASH)
if (!user || !isPasswordCorrect) throw new AppError('Invalid email or password', 401)
```

bcrypt is slow on purpose, which makes guessing expensive. If the email doesn't exist, we still compare against a fake hash, so a wrong email takes as long as a wrong password. Together with the same message, nobody can tell which emails are registered.

### `auth.service.js`: the order of the checks

```js
if (!user || !isPasswordCorrect) throw new AppError('Invalid email or password', 401)
if (user.status === 'unverified') { ... }
```

The password comes first. So "not verified" is only told to someone who knows the password.

### `auth.routes.js`: never an admin

```js
body('role').isString().isIn(['student', 'owner']).withMessage('Choose student or owner'),
```

The browser can send anything, so the server decides. Sending `role: 'admin'` answers 400.

### `auth.routes.js`: only real text

```js
const emailRule = () => body('email').isString().withMessage('Enter a valid email').bail()
```

Without `isString`, someone could send `{ "email": { "$gt": "" } }`, which MongoDB could read as a query instead of a value. `bail()` stops checking this field after the first failure.

### `middleware/auth.js`: checking the token

```js
return jwt.verify(token, env.JWT_SECRET, { algorithms: ['HS256'] }).id
```

`verify` checks the signature and the expiry, and throws if either is wrong. Only the server knows the secret, so nobody can change the id inside. `algorithms` blocks tokens that claim to need no signature.

```js
const user = await findUserById(toObjectId(readUserId(req)))
```

We load the user on each request, so a deleted or suspended account stops working right away.

### `requireRole.js`: a function that makes middleware

```js
export function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) throw new AppError('You are not allowed to do this.', 403)
    next()
  }
}
```

`...allowedRoles` collects the arguments into a list. It returns the real middleware, which remembers that list. It goes after `auth`, because it needs `req.user`.

### `rateLimiters.js`: one counter per route

```js
export const loginLimiter = createLimiter()
export const registerLimiter = createLimiter()
```

Each one has its own count, so 10 failed logins don't block registering. Counts are per IP address and live in memory, so restarting the server resets them.

### `sendEmail.js`: console fallback

```js
if (!transporter) {
  console.log(`\n--- EMAIL (not sent, no SMTP in .env) ---\nTo: ${to}\n...`)
  return
}
```

During development there's no email account, so the link is printed in the server's console.

## 5 questions my doctor might ask

1. **Why hash the verify and reset tokens if they are random?**
   They work like temporary passwords. If the database leaks, the hashes can't be turned back into working links. SHA-256 is enough here because the tokens are long and random, while passwords need the slower bcrypt.

2. **Why do forgot-password and resend always give the same answer?**
   Otherwise anyone could type emails to find out who has an account. The answer is the same whether or not the email exists, and login uses one message for a wrong email or password.

3. **What is inside the JWT, and is it secret?**
   `{ id, role }` plus the dates. It's signed, not encrypted, so anyone can read it but nobody can change it without the secret. That's why it holds no private data.

4. **Why does the code use `status` and not `isVerified`?**
   The ERD's `users` collection has `status: unverified, active, suspended`, which also covers suspended accounts. When the ERD and a prompt disagree, the ERD wins.

5. **What happens to a user's token after they reset their password?**
   Honest limit: it keeps working until it expires, up to 7 days, because JWTs aren't stored on the server. Stopping that would need a new field, like `passwordChangedAt`, checked in `middleware/auth.js`.
