# Step 01: Server setup

## File map

| File | Job |
|---|---|
| `server.js` | Starts everything: connects to MongoDB, checks collections, then listens. |
| `app.js` | Builds the Express app: middleware, health route, routes, error handling. |
| `src/config/env.js` | Loads `.env` and stops with a clear error if a required value is missing. |
| `src/config/db.js` | `connectDB()` opens the connection, `getDb()` gives it to other files. |
| `src/config/checkCollections.js` | Logs the collections found and warns about missing ones. |
| `src/routes/index.js` | The place where feature routes get added. Empty for now. |
| `src/middleware/notFound.js` | Answers 404 when no route matched. |
| `src/middleware/errorHandler.js` | Turns every error into a JSON response. |
| `src/middleware/validate.js` | Turns express-validator failures into a 400 response. |
| `src/utils/AppError.js` | An error that carries an HTTP status. |
| `src/utils/objectId.js` | Checks and converts ids from URLs. |
| `src/models/*.model.js` | One file per collection, with small helpers. |
| `docs/db-schema/*.json` | The validation rules, exported from the database. |
| `docs/schema-fixes/*.json` | Compass JSON to fix the mismatches. |

## Flow of one request

There are no services or controllers yet, so this is the shortest path. Later requests add route → controller → service → model in the middle.

`GET /api/nope`, an unknown URL:

1. **`server.js` → `startServer`** already ran `connectDB`, `checkCollections` and `app.listen`.
2. **`app.js`** runs `helmet` (safe headers), `cors`, `express.json` and `morgan` (logs the request).
3. **`app.js`**: `/api/health` doesn't match, and **`routes/index.js`** has no match.
4. **`middleware/notFound.js` → `notFound`** throws `new AppError('Route not found: GET /api/nope', 404)`.
5. Express 5 catches the error and calls **`middleware/errorHandler.js` → `errorHandler`**.
6. **`getStatusAndMessage`** finds status 404, and the client receives `{ message }`.

## Key code explained

### `env.js`: stop early

```js
const missing = REQUIRED_VARIABLES.filter((name) => !process.env[name])
if (missing.length > 0) {
  throw new Error(`Missing in .env: ${missing.join(', ')}. Copy .env.example to .env and fill them in.`)
}
```

`process.env` holds the `.env` values. `filter` keeps the names with no value. Throwing here stops the server at startup, instead of failing later on the first login.

### `db.js`: one connection for the whole app

```js
let db = null

export async function connectDB() {
  await client.connect()
  db = client.db(env.DB_NAME)
}

export function getDb() {
  if (!db) throw new Error('The database is not connected yet. Call connectDB() first.')
  return db
}
```

`db` lives in this file. `connectDB` runs once at startup, and every model calls `getDb()`. Opening one connection and reusing it is much faster than opening one per request.

### `server.js`: database first

```js
await connectDB()
await checkCollections()
app.listen(env.PORT, ...)
```

`await` waits for each step. The server only accepts requests once the database is ready.

### `app.js`: the order matters

```js
app.use('/api', apiRoutes)
app.use(notFound)
app.use(errorHandler)
```

Express tries middleware from top to bottom. `notFound` only runs if no route answered, so it must come after the routes. `errorHandler` comes last to catch errors from everything above.

### `AppError.js`: an error with a status

```js
export class AppError extends Error {
  constructor(message, statusCode, errors) {
    super(message)
    this.statusCode = statusCode
    this.errors = errors
  }
}
```

A normal `Error` only has a message. This one also says which HTTP status to send. `super(message)` runs the normal `Error` setup.

### `errorHandler.js`: duplicate values

```js
if (error.code === DUPLICATE_KEY_CODE) {
  const field = Object.keys(error.keyValue || {})[0] || 'value'
  return { status: 409, message: `This ${field} is already in use.` }
}
```

MongoDB uses code 11000 when a unique index rejects a value, like a second account with the same email. `keyValue` says which field it was, so the student gets a clear 409 and not a 500.

### `errorHandler.js`: hiding details in production

```js
const message = status >= 500 && env.NODE_ENV === 'production' ? 'Something went wrong. Please try again.' : error.message
```

```js
if (env.NODE_ENV !== 'production') body.stack = error.stack
```

A 500 is a bug, and its message could reveal internal details. In production the user gets a general message and no stack. The full error is still logged on the server.

### `errorHandler.js`: why `next` stays

```js
export function errorHandler(error, req, res, next) {
```

`next` isn't used, but Express recognises an error handler by its **4 parameters**. With 3, it would be treated as normal middleware.

### `validate.js`: one message per field

```js
const errors = {}
result.array().forEach((error) => {
  if (!errors[error.path]) errors[error.path] = error.msg
})
throw new AppError('Please check the highlighted fields.', 400, errors)
```

`error.path` is the field's name. Only the first message of each field is kept, because a form shows one error under each input.

### `objectId.js`: a stricter check

```js
return typeof id === 'string' && /^[0-9a-fA-F]{24}$/.test(id)
```

A MongoDB id is 24 hexadecimal characters. The driver's `ObjectId.isValid` also accepts any 12-character text, so a URL like `/dorms/abcdefghijkl` would pass it and get the wrong answer.

### `users.model.js`: protecting the password

```js
export function toPublicUser(user) {
  const publicUser = { ...user }
  delete publicUser.passwordHash
  return publicUser
}
```

`{ ...user }` makes a copy, then the hash is removed from the copy. Every user sent to the client must go through this.

### `checkCollections.js`: warn, don't stop

```js
const missing = EXPECTED_COLLECTIONS.filter((name) => !existing.includes(name))
missing.forEach((name) => console.warn(`WARNING: collection "${name}" is missing. Create it in Compass.`))
```

The collections are created in Compass, never from code. So the server warns you and keeps running, because the other features still work.

## 5 questions my doctor might ask

1. **Why no Mongoose?**
   The database and its rules are managed in Compass with `$jsonSchema`. Mongoose would define a second copy of the schema in code, and the two could disagree. The official driver just reads and writes.

2. **Why separate `app.js` and `server.js`?**
   `app.js` describes the app and `server.js` runs it. That keeps startup steps in one place, and the app can be tested without opening a real port.

3. **Why is there no try/catch in the routes?**
   Express 5 sends errors from async functions to the error handler automatically. So there's one place that decides how every error looks.

4. **What do helmet, cors and morgan do?**
   Helmet adds safe HTTP headers. CORS lets browsers call the API only from the client's address (`CLIENT_URL`). Morgan logs each request during development.

5. **What is the secret in `.env`, and why isn't it in Git?**
   `JWT_SECRET` signs login tokens, so anyone who has it could fake a login. `.gitignore` keeps `.env` out of Git, and `.env.example` shows which values are needed without the real ones.
