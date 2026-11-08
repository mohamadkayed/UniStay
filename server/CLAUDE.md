# UniStay — Server (Node + Express + MongoDB)

Backend for the UniStay senior project (CSCI490, LIU). It serves the React client in `../client`.
The **API contract** (every URL, body and response) is in `../client/CLAUDE.md`. Match it **exactly** —
also read `../client/src/services/` to see what the frontend sends and expects.

## Who I am — write code at MY level
I am a **fresh graduate student**, not a senior engineer. I must explain every line to my doctor.
- Plain **JavaScript**, ES modules (`"type": "module"`).
- **Express 5** (async errors reach the error handler automatically — no asyncHandler wrapper).
- **Official `mongodb` driver. NO Mongoose.**
- Packages allowed: express, mongodb, dotenv, cors, helmet, morgan, bcryptjs, jsonwebtoken,
  express-validator, express-rate-limit, nodemailer, nodemon (dev). Ask before adding anything else.
- No TypeScript, no classes except `AppError`, no dependency injection, no repositories/generic base services.

## Database (created by me in MongoDB Compass)
- The database and collections are created in **MongoDB Compass**, with validation rules (`$jsonSchema`) set there.
  **The backend does not define schemas.** It only connects and reads/writes.
- My validation rules are exported to `docs/db-schema/<collection>.json`. Use those **exact field names**.
- If a feature needs a collection or field that is missing, **stop and tell me**, and give me the
  `$jsonSchema` JSON to paste into Compass (Collection → Validation tab). Don't create it from code.
- Indexes needed (e.g. unique email): tell me which to add in Compass (Indexes tab).
- Expected collections: users, universities, listings, requests (inquiries + messages), favorites,
  reviews, notifications, roommateRequests, reports.

## Folder structure
```
server/
  src/
    config/       db.js (connectDB, getDb), env.js (reads + checks .env)
    models/       one file per collection: returns the collection + small helpers
                  (e.g. toPublicUser removes password). NO schemas here.
    routes/       *.routes.js — URL + middleware + controller, nothing else
    controllers/  read req, call a service, send res. No database code here.
    services/     business logic + database queries (costService.js holds the cost formula)
    middleware/   auth.js (JWT), requireRole.js, validate.js, errorHandler.js, notFound.js
    utils/        AppError.js, sendEmail.js, generateToken.js, distance.js, objectId.js
  scripts/        seed.js (universities + sample listings for the demo)
  docs/db-schema/ my Compass validation rules
  app.js          express app, middleware, routes
  server.js       connects to DB, then starts listening
  .env / .env.example
```

## Rules
- Flow is always: **route → middleware → controller → service → model/collection**.
- Controllers stay tiny (5–15 lines). Services never touch `req`/`res`.
- Every error: `throw new AppError('message', statusCode)` → `errorHandler` sends `{ message }`.
  Validation errors → 400 `{ message, errors: { field: 'msg' } }`.
- Validate every body/query with express-validator in the route file + `validate` middleware.
  Rules must match the frontend `validators.js` (password min 8, a letter and a number; Lebanese phone 8 digits).
- Check every `:id` is a valid ObjectId (`utils/objectId.js`) → 400 if not, 404 if not found.
- Never return passwords or tokens. Passwords hashed with bcryptjs. Email-verification and reset tokens
  are random (crypto), stored **hashed** (sha256) with an expiry (verify 24h, reset 1h).
- Users can only read/change their own data (check owner/student ids in the service).
- Students see only listings with status `approved`.
- Use `createdAt` / `updatedAt` dates on every insert/update.
- Short comments for the "why". Clear names. Files < 150 lines.
- Emails: Nodemailer. If SMTP values are missing in `.env`, print the link to the console instead (dev mode).

## .env
```
PORT=5000
MONGO_URI=mongodb://localhost:27017
DB_NAME=unistay
JWT_SECRET=change_me
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
SMTP_HOST= SMTP_PORT= SMTP_USER= SMTP_PASS= EMAIL_FROM=
```

## Working rules for every task
1. Build only the part I ask for in this prompt.
2. Start with a short plan (files to create/edit), then code.
3. Test every new endpoint yourself (curl or a small script) with success AND error cases, and show me the results.
4. Add the requests to `docs/api.http` (REST Client format) so I can test them in VS Code.
5. Write `docs/explain/<step>.md`: file map, the flow of one request through route → middleware →
   controller → service → DB with file + function names, key code line by line in simple English,
   and 5 questions my doctor might ask with answers.
6. Finish with files changed, a 3–5 line simple explanation, and a commit message. Don't commit — I do.
