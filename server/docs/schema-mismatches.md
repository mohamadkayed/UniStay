# Database vs frontend: mismatches

Compared `docs/db-schema/*.json` (exported from the live `unistay` database) with `client/src/services/`, the client constants and the API contract in `CLAUDE.md`.

**Nothing here has been changed in the database or in the code.** The ready-to-paste JSON is in `docs/schema-fixes/<collection>.json`.

## How to apply a fix in Compass

1. Open the collection → **Validation** tab.
2. Replace everything with the content of `docs/schema-fixes/<collection>.json`.
3. Press **Update**.

Each file is your current rules plus the changes below. Each was tested on a throwaway database: the sample document was accepted, and bad values were still rejected.

Your rules don't use `additionalProperties: false`, so a missing field is **accepted silently**, while a wrong enum value is **rejected**. So rows marked "Rejected" would crash a request today, and rows marked "Silent" would save without any rule checking them.

## 1. Fixes that need Compass JSON

### `users`: `docs/schema-fixes/users.json`

| Frontend sends | Database now | Today | Fix |
|---|---|---|---|
| `phone` (register, profile) | only `ownerProfile.phone` | Silent | Add `phone`, 8 digits |
| `major` | missing | Silent | Add `studentProfile.major` |
| `year` | missing | Silent | Add `studentProfile.year`, 1 to 5 |
| `roomTypes` (a list) | `studentProfile.roomType` (one id) | Silent | Replace with `studentProfile.roomTypes` |
| `cities` | missing | Silent | Add `studentProfile.cities` |
| `amenities` | missing | Silent | Add `studentProfile.amenities` |
| `transportMode: 'van'` | enum has `bus` | **Rejected** | Enum becomes `walk, service, van, car` |
| `sleepSchedule: 'early_bird' / 'night_owl'` | enum `early, late, flexible` | **Rejected** | Enum becomes `early_bird, night_owl, flexible` |
| `budget` (roommate) | missing | Silent | Add `studentProfile.roommateBudget` |
| `moveInDate` | missing | Silent | Add `studentProfile.moveInDate` |
| `guests` | missing | Silent | Add `studentProfile.habits.guests` |
| `studyHabits` | missing | Silent | Add `studentProfile.habits.studyHabits` |
| `bio` | missing | Silent | Add `studentProfile.bio`, max 300 |
| Dorm's `owner.isVerified` | missing | Silent | Add `ownerProfile.isVerified` |

### `inquiries`: `docs/schema-fixes/inquiries.json`

| Frontend expects | Database now | Today | Fix |
|---|---|---|---|
| `status: pending, accepted, rejected, cancelled` | enum `open, closed` | **Rejected** | Replace the enum |
| `moveInDate` | missing | Silent | Add `moveInDate` |

### `reviews`: `docs/schema-fixes/reviews.json`

| Frontend sends | Database now | Today | Fix |
|---|---|---|---|
| Only `rating` is required, categories are optional | all 4 `ratings` required | **Rejected** when one is skipped | Categories become optional |

### `notifications`: `docs/schema-fixes/notifications.json`

| Frontend expects | Database now | Today | Fix |
|---|---|---|---|
| `type: price_drop, dorm_available` | not in the enum | **Rejected** | Add both |

### `costEstimates`: `docs/schema-fixes/costEstimates.json`

| Frontend uses | Database now | Today | Fix |
|---|---|---|---|
| `transportMode: 'van'` | enum has `bus` | **Rejected** | Same enum as `users` |

### `roommateRequests`: `docs/schema-fixes/roommateRequests.json`

| Frontend sends | Database now | Today | Fix |
|---|---|---|---|
| `message` | missing | Silent | Add `message`, max 200 |

### `amenities` and `roomTypes`: `docs/schema-fixes/amenities.json`, `docs/schema-fixes/roomTypes.json`

The frontend uses short values (`'wifi'`, `'single'`). The database stores ids, and only knows names like "Wi-Fi". Nothing links the two, so I added an optional `key` field. After updating the rules, add the `key` to these documents in Compass:

| Collection | Document `name` | `key` |
|---|---|---|
| *`npm run seed` already adds these keys, so you only need to paste the rules.* | | |
| amenities | Wi-Fi | `wifi` |
| amenities | Generator | `generator` |
| amenities | Air conditioning | `ac` |
| amenities | Furnished | `furnished` |
| amenities | Laundry | `laundry` |
| amenities | Shared kitchen | `kitchen` |
| amenities | Parking | `parking` |
| amenities | Security | `security` |
| roomTypes | Single room | `single` |
| roomTypes | Double room | `double` |
| roomTypes | Shared apartment | `shared` |

Not in the frontend at all: 6 amenities (24/7 electricity, Water tank, Heating, Elevator, Study room, Cleaning service) and 2 room types (Triple room, Studio). They can't be chosen until they are added to `client/src/utils/constants.js`.

### `listings`: `docs/schema-fixes/listings.json`

| Server saves | Database now | Today | Fix |
|---|---|---|---|
| `reviewCount`, updated after each review | missing | Silent | Add `reviewCount` |

The prompt said `averageRating`, but your ERD already has `ratingAvg`, so the code uses `ratingAvg`.

## 2. Indexes to add in Compass (Indexes tab)

| Collection | Index | Why |
|---|---|---|
| `roommateRequests` | `{ sender: 1, receiver: 1 }`, **not** unique | Fast check between two students. Not unique, because asking again after a decline creates a new request |
| `roommateRequests` | `{ receiver: 1 }` | Fast "requests I received" list |
| `amenities` | `{ key: 1 }`, unique, sparse | One document per key |
| `roomTypes` | `{ key: 1 }`, unique, sparse | One document per key |
| `reports` | `{ reporter: 1, targetId: 1 }` | Fast check for an open report by the same user |

## 3. Decisions for you (no JSON needed)

1. **Universities have no city, lat or lng. DECIDED: one row per campus.** The contract says `GET /api/universities` returns `{ _id, name, city, lat, lng }`, but those live on `campuses`. So the API returns one row per campus: `_id` is the campus id and `name` is like "LAU – Byblos Campus". The frontend's `university` maps to `studentProfile.campus` and `nearbyCampuses.campus`, with no schema change.
2. **BAU, Balamand (UOB) and Lebanese University have no campus documents.** They won't appear in the list until you add campuses in Compass.
3. **Collection names differ from `server/CLAUDE.md`.** It expects `requests` and `favorites`. Your database has `inquiries` + `messages`, and `wishlists`. **Recommended:** keep your database and update `CLAUDE.md`. The startup check expects your 18 collections.
4. **City names differ.** The frontend's `CITIES` has `Jbeil` and `Saida`. The LAU campus city is `Byblos`, and no campus is in Saida. Pick one spelling, or the city filter finds nothing.
5. **Fares differ.** `settings.transport` has service 2, car 0.15. The client's `TRANSPORT_MODES` has service 1.5, car 0.1. Bus 1 and 20 school days already agree. The client doesn't read `settings`, so one of them should change.
6. **Report type.** The client sends `targetType: 'dorm'`, and the enum is `listing, user, review`. **Recommended:** the server changes `dorm` to `listing`, so no JSON is needed.

## 4. Names the server will translate (no change needed)

| Frontend / API | Database |
|---|---|
| `password` | `passwordHash` (hashed) |
| `university` | `studentProfile.campus`, `nearbyCampuses[].campus` |
| `preferences.maxBudget` | `studentProfile.budgetMax` |
| `preferences.*`, `roommateProfile.*` | `studentProfile.*`, `studentProfile.habits.*` |
| `roommateProfile.budget` | `studentProfile.roommateBudget` |
| `dormId`, `dorm` | `listing` |
| `gender` query | `genderPolicy` |
| `rating` | `overall` |
| `cleanliness, value, location, owner` | `ratings.*` |
| `POST /requests` `message` | a document in `messages` with `conversationType: 'inquiry'` |

## 5. For the server code later

- **`isVerified`:** the auth prompt said `isVerified: false`, but `users` has `status`. The code uses `status: 'unverified'` and then `'active'`, as in your ERD.
- **`phone` is already being saved** at the top level of `users` (auth needs it). Paste `users.json` so the rules check it too.

- **Fields only the server fills:** `inquiries.owner`, `reviews.inquiry`, `reports.reporter`, `reports.priority`, `reports.status`, `users.status`.
- **`moveInDate`:** the client sends `'2027-02-01'` and its date input needs that format back. The server must convert to a date when saving, and back to `YYYY-MM-DD` when sending.
- **`extraCosts[].frequency` is required**, and the client doesn't know about it. `calculateMonthlyTotal` adds every cost, so a `one_time` cost would be counted as monthly. The API should send only monthly costs in `extraCosts`.
- **`propertyType`:** the enum is `dorm, apartment, studio`, but the mock data also uses `house`. The seed must use only the enum's values.
- **`user.university`:** `DormDetails` reads it from the login user, but the contract's user has only `_id, fullName, email, role`. It falls back to the dorm's university.
- **Not used by the frontend yet:** `costEstimates`, `users.compareListings`, `users.blockedUsers`, `users.studentProfile.maxCommuteMinutes`, `roommateRequests.matchScore`, `inquiries.isTenant`, `activityLogs`, `verificationRequests`, `settings`.
