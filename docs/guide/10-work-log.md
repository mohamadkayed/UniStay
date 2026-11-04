# 10. Work log

<div class="tip">

**About the source of this log.** `C:\UniStay` is not a git repository yet, so `git log` has no history to read. This log was rebuilt from the work sessions, in the order they happened. Each step ends with the commit message that was suggested at the end of that session, so you can create the commits in the same order if you start using git now.

</div>

## Step 1 — Understanding the project

Read the use case diagram (Guest, Student, Property Owner, Admin, Registered User, Scheduler), the Chen ERD and the crow's-foot ERD (18 MongoDB collections) and the 39-screen storyboard. No code.

## Step 2 — Client setup

- Vite + React (JavaScript) with Tailwind CSS v4 (Vite plugin), React Router, axios and lucide-react.
- `index.css`: Tailwind, the Plus Jakarta Sans font as the default sans font.
- The folder structure from `CLAUDE.md`.
- UI components: `Button`, `Input` (show/hide password), `Select`, `Loader`, `Alert`, `EmptyState`.
- Layout: `Navbar` (with mobile menu), `Footer`, `MainLayout`.
- `services/api.js` (axios + token interceptor), `endpoints.js`, `authService.js`.
- `AuthContext` + `useAuth` (saved in `localStorage`).
- `constants.js` (roles, universities) and `validators.js`.
- `AppRoutes` with `/` and a 404 page; `.env` / `.env.example`; README.
- A temporary page showing all UI components was checked in the browser, then removed.

> Set up client: Tailwind v4, UI components, layout, auth services and context

## Step 3 — Screen 01 Landing page

`Landing`, `HeroSection` (search → `/search?…`), `HowItWorks`, `CalculatorTeaser`, `FeaturedDorms`, `OwnerCta`, `DormCard`, `utils/calculateCost.js`, `utils/formatPrice.js`, "coming soon" pages for `/search` and `/calculator`.

> Build landing page: hero search, featured dorms, how it works, cost teaser, owner CTA

## Step 4 — Assets

The asset pack (logo, 67 icons, storyboard photos, placeholders) was copied into `src/assets`, then wired in: logo in the navbar and footer, favicons in `public/` and `index.html`, hero photo, dorm card photos and the dorm placeholder.

> Add UniStay assets: logo in navbar/footer, favicons, hero and dorm card photos

## Step 5 — Screen 02 Register

`Register`, `RoleToggle` (`?role=owner` preselects owner), `AuthSidePanel`, `validateRegister`, `utils/getErrorMessage.js`, `Input` `prefix` prop (+961). Then a required **gender** field (`GenderPicker`, `GENDERS`), added to the register API body and to `CLAUDE.md`.

> Add register screen with role toggle, validation and auth side panel
> Add required gender field to register form

A question about the mobile hamburger menu was answered: it comes from the setup prompt and only appears below 768 px; no code change.

## Step 6 — Screen 03 Email verification

`VerifyEmail` (two routes, three states), `ResendEmail` (60-second countdown), `VerifySteps`, `CenteredAuthLayout`. Tested with a temporary fake server; `useRef` guard added so the token is sent only once.

> Add email verification screens: check inbox with resend countdown, verify link states

## Step 7 — Screen 04 Login and dashboards

`Login` (redirect by role, "email not verified" Alert), `LoginSidePanel`, `ProtectedRoute`, `GuestRoute`, `DashboardLayout`, `Sidebar`, `DashboardPlaceholder`, `DASHBOARD_PATHS`, log out in the navbar. The `403 EMAIL_NOT_VERIFIED` answer was added to the API contract. A bug where sidebar log out ended on `/login` was investigated and simplified.

> Add login with role-based redirects, protected/guest routes, dashboard layout and logout

## Step 8 — Screen 05a Forgot password

`ForgotPassword` with the same success message for every email (no user enumeration); `CenteredAuthLayout` got `headerAction` and `isCentered`.

> Add forgot password screen with non-revealing success message

## Step 9 — Screen 05b Reset password + review of screens 01–05b

`ResetPassword` (2-second redirect), `PasswordRules`, `getPasswordChecks`. Review fixes: `Button` `size` prop, equal heading sizes and edge spacing on auth screens, "For owners" link, global focus ring, same footer text everywhere.

> Add reset password screen with live password rules; unify auth screen buttons, headings and spacing

## Step 10 — Landing page change

The calculator teaser section was removed from the landing page (`calculateCost.js` kept for the calculator screen).

> Remove calculator teaser from landing page

## Step 11 — Shared pieces for screens 06–08

Updated `CLAUDE.md` with the dorms / requests / saved / notifications contract and mock mode. New: endpoints, `universityService`, `dormService`, `requestService`, `userService`, `notificationService`, `services/mockApi.js`, `utils/mockData.js`, `utils/distance.js`, `hooks/useFetch.js`, new constants, `VITE_USE_MOCK`. All services were tested in the browser.

> Add dorm, university, request, saved and notification services with mock mode, distance util and useFetch hook

## Step 12 — Screen 06 Search results

`SearchDorms`, `SearchResults`, `searchFilters`, `Filters`, `Pagination`, `useSavedDorms`; `DormCard` updated (all-in price, distance, heart, whole card clickable); `Select` accepts `{ value, label }`; the hero and featured dorms now use the services; `LEBANESE_UNIVERSITIES` removed.

> Add search results screen with URL filters, sort, pagination and save button

## Step 13 — Screen 07 Property details

`DormDetails`, `DormHeader`, `DormCostBox` (live transport), `DormLocation` (map embed), `OwnerCard`, `RequestForm`, `MobileRequestBar`, `PhotoGallery`, `AmenitiesList`, `utils/formatDate.js`; `calculateCostTotals` (semester / year); `useFetch` returns `errorStatus`. Then the mock photos were switched from random internet images to the local storyboard photos.

> Add property details screen with gallery, true cost box, map, owner card and request form
> Use local storyboard photos in mock dorm data

## Step 14 — Screen 08 Notifications + review of screens 06–08

`Notifications`, `NotificationItem`, `NotificationBell`, `utils/timeAgo.js`, `unreadCount` in `AuthContext`. Review fixes: same container width as the navbar, same top spacing, `Button` for the mobile Filters button, same loader size.

> Add notifications screen and navbar bell with unread badge; align search, details and notifications layout

## Step 15 — This guide

`docs/guide/*.md` and `docs/UniStay-Code-Guide.pdf`, generated from the real files.

> Add code study guide (markdown chapters + PDF)
