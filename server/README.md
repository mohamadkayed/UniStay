# UniStay server

Node + Express 5 + MongoDB (official driver) backend for the UniStay client.

## Setup

You need Node 22 and MongoDB running locally.

```bash
cd server
npm install
cp .env.example .env
```

Open `.env` and change these two values:

| Value | What to put |
|---|---|
| `JWT_SECRET` | A long random text |
| `SEED_PASSWORD` | The password of the demo accounts: at least 8 characters, with a letter and a number |

Leave the `SMTP_` values empty in development. The verification and reset links are then printed in the server's console.

Set `NODE_ENV=production` when you deploy. Without it, error answers include the code's stack trace, which helps during development only.

## Compass: collections and indexes

The server does not create collections, rules or indexes. Create them in MongoDB Compass, in a database called `unistay`. The validation rules are in `docs/db-schema/<collection>.json`.

**Paste these first.** Each file in `docs/schema-fixes/` replaces the rules from `docs/db-schema/` for that collection (Validation tab):

`users`, `listings`, `inquiries`, `reviews`, `notifications`, `roommateRequests`, `amenities`, `roomTypes`, `costEstimates`

Saving housing preferences, saving a roommate profile and sending a request all fail until these are pasted. `docs/schema-mismatches.md` explains each change.

| Collection | Holds | Indexes (Indexes tab) |
|---|---|---|
| `users` | Students, owners, admins | `{ email: 1 }` unique |
| `authTokens` | Hashed verify and reset tokens | `{ tokenHash: 1 }` unique, `{ expiresAt: 1 }` |
| `universities` | Universities | `{ shortName: 1 }` unique |
| `campuses` | Campuses, one row per campus in the client | `{ university: 1 }` |
| `listings` | Dorms | `{ status: 1, availability: 1 }`, `{ "location.city": 1 }`, `{ totalMonthlyCost: 1 }`, `{ owner: 1 }`, `{ "nearbyCampuses.campus": 1 }`, a text index |
| `amenities` | Amenity list | `{ name: 1 }` unique, **`{ key: 1 }` unique + sparse** |
| `roomTypes` | Room type list | `{ name: 1 }` unique, **`{ key: 1 }` unique + sparse** |
| `wishlists` | Saved dorms | `{ student: 1, listing: 1 }` unique |
| `inquiries` | Requests | `{ student: 1, listing: 1 }` unique, `{ owner: 1, lastMessageAt: -1 }` |
| `messages` | Request messages | `{ conversation: 1, createdAt: 1 }` |
| `notifications` | Notifications | `{ user: 1, isRead: 1, createdAt: -1 }` |
| `roommateRequests` | Roommate requests | **`{ sender: 1, receiver: 1 }` not unique**, **`{ receiver: 1 }`** |
| `reviews` | Dorm reviews | `{ inquiry: 1 }` unique, `{ listing: 1 }` |
| `reports` | Reports | `{ status: 1, priority: 1 }`, **`{ reporter: 1, targetId: 1 }`** |
| `costEstimates` | Not used by the server yet | None |
| `verificationRequests` | Not used by the server yet | None |
| `activityLogs` | Not used by the server yet | `{ createdAt: -1 }` |
| `settings` | Not used by the server yet | None |

The indexes in **bold** still need to be added to your database.

## How to run

```bash
npm run seed
npm run dev
```

In a second terminal:

```bash
cd client
npm install
npm run dev
```

The client needs `VITE_API_URL=http://localhost:5000/api` in `client/.env`.

The server's start log lists the collections it found and warns about any that are missing. To check it works, open http://localhost:5000/api/health, which answers `{"status":"ok"}`. The client opens on http://localhost:5173.

| Script | What it does |
|---|---|
| `npm run dev` | Starts the server, and restarts it when a file changes |
| `npm start` | Starts the server once |
| `npm run seed` | Replaces the demo data, which is marked `isSeed: true`. Your own data stays |
| `node scripts/reviewListing.js <listingId> approve|reject "message"` | Temporary: the admin's decision on a listing, until the admin screens exist |
| `node scripts/sendAvailabilityReminders.js` | Reminds owners about listings not confirmed in 30 days (a daily cron job in production) |

## Seed accounts

The password of all of them is `SEED_PASSWORD` from `.env`.

| Role | Email |
|---|---|
| Admin | `seed.admin@unistay.test` |
| Owner | `rana.owner@unistay.test`, `karim.owner@unistay.test` |
| Student (main demo account) | `nour.student@unistay.test` |
| Female students looking for a roommate | `lara.k@unistay.test`, `maya.s@unistay.test`, `jana.h@unistay.test`, `rita.n@unistay.test`, `dana.k@unistay.test` |
| Male students looking for a roommate | `omar.m@unistay.test`, `ali.f@unistay.test`, `hadi.z@unistay.test` |

## Endpoints

All URLs start with `/api`. Try them in VS Code with `docs/api.http` (REST Client extension).

**Access:** Public = no login. User = any logged-in user. Student = logged-in students only.

### Auth
| Method + URL | Access | Body or query |
|---|---|---|
| `POST /auth/register` | Public | `{ fullName, email, phone, password, role, gender }` |
| `GET /auth/verify-email/:token` | Public | |
| `POST /auth/resend-verification` | Public | `{ email }` |
| `POST /auth/login` | Public | `{ email, password }` → `{ token, user }` |
| `POST /auth/forgot-password` | Public | `{ email }` |
| `POST /auth/reset-password/:token` | Public | `{ password }` |
| `GET /auth/me` | User | |

Register, resend, login and forgot password allow 10 tries per 15 minutes from one address.

### Universities and dorms
| Method + URL | Access | Body or query |
|---|---|---|
| `GET /universities` | Public | |
| `GET /dorms` | Public | `university, city, minRent, maxRent, roomType, gender, amenities, sort, page, limit` |
| `GET /dorms/:id` | Public | The owner's phone is not included |
| `GET /dorms/:id/reviews` | Public | → `{ reviews, averages }` |
| `POST /dorms/:id/reviews` | Student, with an accepted request | `{ rating, cleanliness, value, location, owner, comment }` |

### Profile and saved dorms
| Method + URL | Access | Body |
|---|---|---|
| `GET /users/me` | User | |
| `PUT /users/me` | User | `{ fullName, phone, university, major, year, gender }` |
| `PUT /users/me/preferences` | Student | `{ maxBudget, roomTypes, cities, amenities, transportMode }` |
| `PUT /users/me/roommate-profile` | Student | `{ lookingForRoommate, budget, moveInDate, sleepSchedule, cleanliness, smoking, guests, studyHabits, bio }` |
| `PUT /users/me/password` | User | `{ currentPassword, newPassword }` |
| `GET /users/saved` | Student | |
| `POST /users/saved/:dormId` | Student | Toggles, → `{ saved }` |

### Requests
| Method + URL | Access | Body |
|---|---|---|
| `POST /requests` | Student | `{ dormId, message, moveInDate }` |
| `GET /requests/my` | Student | |
| `GET /requests/:id` | The request's student or owner | The owner's phone is included once accepted |
| `POST /requests/:id/messages` | The request's student or owner | `{ text }` |
| `PATCH /requests/:id/cancel` | The request's student | Only while pending |

### Roommates
| Method + URL | Access | Body or query |
|---|---|---|
| `GET /roommates` | Student | `university, gender, maxBudget`. Same gender only |
| `GET /roommates/requests` | Student | → `{ sent, received }` |
| `PATCH /roommates/requests/:id` | The request's receiver | `{ status }`: `accepted` or `declined` |
| `GET /roommates/:userId` | Student | Contacts are included once accepted |
| `POST /roommates/:userId/request` | Student | `{ message }` |

### Notifications
| Method + URL | Access | Query |
|---|---|---|
| `GET /notifications` | User | `unread=true` is optional |
| `PATCH /notifications/read-all` | User | |
| `PATCH /notifications/:id/read` | The notification's user | |

### Reports
| Method + URL | Access | Body |
|---|---|---|
| `POST /reports` | User | `{ targetType, targetId, reason, details }` |

### Health
| Method + URL | Access |
|---|---|
| `GET /health` | Public |

## Where things are

| Path | What it holds |
|---|---|
| `server.js` | Connects to the database, then starts listening |
| `app.js` | The Express app: middleware and routes |
| `src/config/` | `.env` values, the database connection, the collection check |
| `src/routes/` | URLs, validation rules and middleware for each feature |
| `src/controllers/` | Read the request, call a service, send the answer |
| `src/services/` | Business rules and database queries |
| `src/models/` | One file per collection |
| `src/middleware/` | Login check, role check, validation, rate limits, error handling, 404 |
| `src/utils/` | `AppError`, ObjectId checks, tokens, email, distance |
| `scripts/` | Seed data and the temporary accept tool |
| `docs/db-schema/` | The validation rules in the database |
| `docs/schema-fixes/` | Compass JSON for the mismatches |
| `docs/schema-mismatches.md` | What differs between the database and the frontend |
| `docs/api.http` | Requests to try in VS Code |
| `docs/explain/` | Study guides |
