# UniStay — Client (React + Tailwind)

Senior project (CSCI490, LIU). A web platform that helps university students in Lebanon
find affordable dorms near their university and see the **true total cost** (rent + extras).
Actors: **student**, **property owner**, **admin**.

Stack: React (Vite) + Tailwind CSS v4 · Node/Express + MongoDB (backend is a separate folder, built later).

## Who I am — write code at MY level
I am a **fresh graduate student**, not a senior engineer. I must be able to explain every line to my doctor.
- Plain **JavaScript** (no TypeScript).
- Function components + hooks only: `useState`, `useEffect`, `useContext`, `useNavigate`, `useParams`, `useSearchParams`.
- Forms: controlled inputs with `useState` + my own `validators.js`. **No** react-hook-form, Formik, Zod, Yup.
- State: React Context only (`AuthContext`). **No** Redux, Zustand, React Query.
- HTTP: one axios instance in `services/api.js`.
- Routing: `react-router-dom`.
- Icons: `lucide-react` or SVGs in `assets/icons`. **No** UI kits (no MUI, shadcn, Chakra).
- No over-engineering: no custom design-system abstractions, no HOCs, no generic factories, no premature optimization (`useMemo`/`useCallback` only if really needed).

## Clean code rules
- One component per file, PascalCase file names (`HeroSection.jsx`); hooks/utils camelCase.
- Keep files short (aim < 150 lines). If a page grows, split it into section components inside its page folder.
- Clear names: `isLoading`, `errorMessage`, `handleSubmit` — no `x`, `data2`, `temp`.
- Pages never call axios directly → they call a function from `services/`.
- All backend URLs live in `services/endpoints.js`. All fixed lists (roles, universities, cities…) live in `utils/constants.js`.
- Short comments only where the "why" is not obvious. No commented-out code.
- Every form shows: field errors under the input, a loading state on the button (disabled while sending), and a general error/success `Alert`.

## Design
- Follow the storyboard screenshots in `docs/screens/` as closely as possible (layout, text, sections).
- Style: clean monochrome, Vercel-like. Black / white + Tailwind `neutral` grays. One accent = black.
- Font: **Plus Jakarta Sans** (Google Fonts, imported in `index.css`).
- Logo: wordmark "UniStay" (black on light backgrounds).
- Tagline: "Smart student housing for Lebanon".
- **Mobile-first and responsive** (phone, tablet, desktop). Rounded-lg/xl corners, subtle borders, generous spacing.
- Accessible basics: every input has a `<label>`, buttons have real text, good contrast, visible focus ring.

## Reference files
- `docs/screens/` — storyboard PNGs (01-landing, 02-register, 03-email-verification, 04-login, 05a-forgot-password, 05b-reset-password, 06-search-results, 07-property-details, 08-notifications, 09-student-dashboard, 10-profile, 11-cost-calculator, 12-commute-comparison, 13-recommendations, 14-wishlist, 15-comparison, 16-inquiries, 17-roommate-matching, 18-roommate-profile, 19-write-review, 20-report, …)
- `docs/erd.png` — database ERD (use its field names for forms and API bodies)
- `docs/use-case.png` — use case diagram
If a screen and the ERD disagree on a field, **follow the ERD and tell me**.

## Folder structure
Follow the structure already in `src/` (components/common, components/ui, layout, pages/<screen>, context, hooks, services, routes, utils).
Do **not** create new top-level folders without asking me.

## Auth API contract (backend will be built to match this)
| Action | Method + URL | Body |
|---|---|---|
| Register | `POST /api/auth/register` | `{ fullName, email, phone, password, role, gender }` (gender: `male` · `female`) |
| Verify email | `GET /api/auth/verify-email/:token` | – |
| Resend verification | `POST /api/auth/resend-verification` | `{ email }` |
| Login | `POST /api/auth/login` | `{ email, password }` → `{ token, user }` (`user` has `_id, fullName, email, role`). Unverified email → `403 { code: 'EMAIL_NOT_VERIFIED', message }` |
| Forgot password | `POST /api/auth/forgot-password` | `{ email }` |
| Reset password | `POST /api/auth/reset-password/:token` | `{ password }` |
| Current user | `GET /api/auth/me` | – (Bearer token) |

## Dorms, requests, saved & notifications API contract
| Action | Method + URL | Notes |
|---|---|---|
| Universities | `GET /api/universities` | `[{ _id, name, city, lat, lng }]` |
| Search dorms | `GET /api/dorms` | query: `university, city, minRent, maxRent, roomType, gender, amenities (comma list), sort (price_asc, price_desc, newest, distance), page, limit` → `{ dorms, total, page, pages }` (only approved listings) |
| Dorm details | `GET /api/dorms/:id` | full listing + owner `{ fullName, phone, isVerified }` |
| Send request / inquiry | `POST /api/requests` | `{ dormId, message, moveInDate }` (student only) |
| Save / unsave dorm | `POST /api/users/saved/:dormId` | toggles, returns `{ saved: true/false }` |
| Saved dorms | `GET /api/users/saved` | list of dorms |
| Notifications | `GET /api/notifications` | query `unread=true` optional → `{ notifications, unreadCount }` |
| Mark one read | `PATCH /api/notifications/:id/read` | – |
| Mark all read | `PATCH /api/notifications/read-all` | – |

## Student features API contract (screens 09–20)
| Action | Method + URL | Notes |
|---|---|---|
| My profile | `GET /api/users/me` · `PUT /api/users/me` | `{ fullName, phone, university, major, year, gender }` |
| Housing preferences | `PUT /api/users/me/preferences` | `{ maxBudget, roomTypes [], cities [], amenities [], transportMode }` |
| Roommate profile | `PUT /api/users/me/roommate-profile` | `{ lookingForRoommate, budget, moveInDate, sleepSchedule, cleanliness (1–5), smoking, guests, studyHabits, bio }` |
| Change password | `PUT /api/users/me/password` | `{ currentPassword, newPassword }` |
| My requests | `GET /api/requests/my` | student's requests with dorm info + status (pending, accepted, rejected, cancelled) |
| Request thread | `GET /api/requests/:id` | request + `messages [{ sender, text, createdAt }]` |
| Send message | `POST /api/requests/:id/messages` | `{ text }` |
| Cancel request | `PATCH /api/requests/:id/cancel` | only while pending |
| Find roommates | `GET /api/roommates` | query `university, gender, maxBudget` → students with `lookingForRoommate: true` (same gender only) |
| Roommate profile | `GET /api/roommates/:userId` | public fields only (no phone/email until accepted) |
| Roommate request | `POST /api/roommates/:userId/request` · `GET /api/roommates/requests` · `PATCH /api/roommates/requests/:id` | `{ message }` · list sent/received · `{ status: accepted/declined }` |
| Dorm reviews | `GET /api/dorms/:id/reviews` · `POST /api/dorms/:id/reviews` | `{ rating, cleanliness, value, location, owner, comment }` — only students with an accepted request, one review per dorm |
| Report | `POST /api/reports` | `{ targetType: 'dorm' or 'user', targetId, reason, details }` |

Recommendation score and roommate match score are calculated **in the frontend** (`utils/scoreDorm.js`, `utils/matchScore.js`) with simple, explainable rules. Commute estimates use `utils/distance.js` + average speeds and fares from `constants.js` (no routing APIs).

Field names for a dorm/listing come from `docs/erd.png` (expected: title, description, city, address, lat, lng, university, roomType, gender, capacity, rent, deposit, extraCosts { generator, electricity, water, internet }, amenities [], rules [], photos [], status, lastConfirmedAt, owner).

Base URL comes from `.env` → `VITE_API_URL=http://localhost:5000/api`.
The backend may not be running yet: forms must handle a failed request gracefully (show the error Alert, never crash).

### Mock mode (temporary, until the backend routes exist)
If `.env` has `VITE_USE_MOCK=true`, the service functions return data from `src/utils/mockData.js` (wrapped in a Promise with a small delay) instead of calling axios. The mock logic lives **only inside the service files**, so pages never know the difference. Delete mock mode when the backend is ready.

## Shared logic
- `utils/calculateCost.js` — true monthly cost = rent + generator + electricity + water + internet + transport. Also returns semester (×4) and year (×12). Use it everywhere a total is shown.
- `utils/distance.js` — straight-line km between two lat/lng points (Haversine). Used for "X km from campus" (no real routing APIs — out of scope).
- `hooks/useFetch.js` — `{ data, isLoading, error, refetch }` for any GET.

## Out of scope (don't build)
Arabic/RTL, map view on search results, real routing APIs, live chat, websockets, analytics charts, save search, WhatsApp contact.

## Working rules for every task
1. Build **only** the screen I ask for in this prompt. Don't start the next one.
2. Start with a short plan (files you will create/edit), then code.
3. When done: run `npm run lint` and `npm run build` and fix all errors.
4. Finish with: list of files created/changed, a 3–5 line explanation of how it works (simple words, so I can explain it to my doctor), and a suggested git commit message.
5. Write a study guide `docs/explain/<screen-number>-<screen-name>.md` with:
   - **File map**: every file this screen uses and its one-line job.
   - **Flow**: the path of one main user action as a numbered list (e.g. click → handleSubmit → validators → authService → api.js → backend → response → AuthContext → navigate), with the file and function name at each step.
   - **Key code explained**: the important lines of each new file, explained line by line in simple English (what it does + why).
   - **React concepts used**: e.g. useState, useEffect, props, Context, controlled inputs — one short explanation each, tied to where it appears.
   - **5 questions my doctor might ask** about this screen, with short answers.
6. Don't commit — I commit myself.
