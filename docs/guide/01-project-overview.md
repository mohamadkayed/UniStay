# 1. Project overview

## What UniStay does

UniStay is a web platform that helps **university students in Lebanon** find affordable dorms near their university. Its main idea is the **true total cost**: in Lebanon the rent is only part of the monthly bill. Students also pay for the **generator**, **electricity**, **water**, **internet** and **transport**. UniStay shows all of these together, so a student can compare homes honestly before contacting an owner.

The tagline used everywhere in the app is: **"Smart student housing for Lebanon"**.

This guide explains the **front end** (the part that runs in the browser). It lives in the folder `C:\UniStay\client`. The back end (Node/Express + MongoDB) is a separate folder that will be built later. Until then, the app can run in **mock mode**, where fake data from `src/utils/mockData.js` replaces the server (Chapter 9).

## The three actors

The use case diagram of the project has three human actors and one system actor:

| Actor | What they do on UniStay |
|---|---|
| **Student** | Searches dorms, filters them, sees the true cost, saves dorms, sends requests to owners, reads notifications. Later: roommate matching, reviews, reports. |
| **Property owner** | Lists dorms, keeps availability up to date, answers requests. Owners must be verified by an admin. |
| **Admin** | Verifies owners, moderates listings and reviews, handles reports, manages platform data. |
| **Scheduler** (system) | A timed job (no person) that hides stale listings and sends availability reminders. Not part of the front end. |

In the code the three roles are fixed values in `src/utils/constants.js`:

<div class="code-path">src/utils/constants.js · lines 1–5</div>

```jsx start=1
export const ROLES = {
  STUDENT: 'student',
  OWNER: 'owner',
  ADMIN: 'admin',
}
```

Every logged-in user has exactly one of these roles (`user.role`). The role decides which dashboard the user sees after login and what they are allowed to do on each page (for example, only students can save a dorm or send a request).

## Which screens are done

The storyboard has 39 screens. The first nine (plus the role dashboards as placeholders) are built:

| # | Screen | Route (URL) | Status |
|---|---|---|---|
| 01 | Landing page | `/` | Done |
| 02 | Register | `/register` | Done |
| 03 | Email verification | `/verify-email/sent`, `/verify-email/:token` | Done |
| 04 | Login | `/login` | Done (+ placeholder dashboards `/student`, `/owner`, `/admin`) |
| 05a | Forgot password | `/forgot-password` | Done |
| 05b | Reset password | `/reset-password/:token` | Done |
| 06 | Search results | `/search` | Done |
| 07 | Property details | `/dorms/:id` | Done |
| 08 | Notifications | `/notifications` | Done |
| 09–38 | Student tools, owner and admin screens | — | Not started |

Two placeholder pages exist so links never break:

- `ComingSoonPage` — used for `/calculator` (the True Cost Calculator, screen 11).
- `NotFoundPage` — used for any URL that does not exist (`*` route).

## What a visitor can do today

1. Open the landing page, choose a university and a maximum rent, and search.
2. Filter and sort the results, page through them, and save dorms (students).
3. Open a dorm and see its photos, the full monthly cost (per month, per semester and per year), the map, the owner, and send a request (students).
4. Register (student or owner), verify the email, log in, reset a forgotten password.
5. See notifications with an unread badge in the navbar.

## The rules the code follows

The project has a `CLAUDE.md` file with the rules for every piece of code. The most important ones, which you will see again and again in this guide:

- Plain **JavaScript**, function components and a small set of hooks only.
- Forms are **controlled inputs** with `useState` and our own `validators.js` (no form library).
- Shared state lives in **one** React Context: `AuthContext`.
- Pages never call axios directly. They call a function from `services/`, and all URLs live in `services/endpoints.js`.
- All fixed lists (roles, cities, amenities…) live in `utils/constants.js`.
- One component per file, files under about 150 lines, clear names such as `isLoading` and `handleSubmit`.
- Every form shows field errors, a loading button and a general `Alert`.
- Design: black and white with Tailwind `neutral` grays, the Plus Jakarta Sans font, mobile-first.

<div class="tip">

**How to read this guide.** Every grey code block is copied automatically from the real file. The black bar above it shows the file path and the line numbers, so you can open the same lines in VS Code. When the text says "line 12", it means the number printed at the left of that code block.

</div>
