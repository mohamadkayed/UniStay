# 11. Defense preparation

Twenty-five questions your doctor might ask, with short answers you can say in your own words.

## Code and architecture

**1. How does the app start?**
`index.html` has an empty `<div id="root">` and loads `main.jsx`. `main.jsx` creates the React root and renders `App`. `App` wraps everything in `BrowserRouter` (routing) and `AuthProvider` (who is logged in), then `AppRoutes` picks the page from the URL, and `MainLayout` draws the navbar and footer around it.

**2. Why is there a `services/` folder? Why don't pages call axios?**
To keep one job per layer. Pages show things and react to the user; services know the URLs and how to talk to the server. If the backend changes a URL, only `endpoints.js` changes. It also made mock mode possible without touching any page.

**3. What does `api.js` do?**
It creates one axios instance with the base URL from `.env` and a request interceptor that adds `Authorization: Bearer <token>` to every request when the user is logged in.

**4. What is `useFetch` and why did you write it?**
A custom hook for every GET: it runs a service function, gives `data`, `isLoading`, `error`, `errorStatus` and `refetch`, runs again when its dependencies change, and ignores answers that arrive after the user already asked for something else. Without it, every page would repeat the same loading/error code.

**5. How does the search page keep the filters after a refresh?**
The filters are stored in the URL (`/search?city=Beirut&page=2`) with `useSearchParams`. The page reads them with `readFilters` on every render and loads results whenever the URL changes. Refresh, Back and shared links all keep the filters, and the landing page search just opens that URL.

**6. How is the true monthly cost calculated?**
`calculateMonthlyTotal` adds the rent, every extra cost (generator, electricity, water, internet) and the transport. `calculateCostTotals` multiplies it by 4 for a semester and 12 for a year. It is in `utils/calculateCost.js` and used by the dorm card, the cost box and the mobile bar, so the number is always calculated the same way.

**7. How do you calculate "1.2 km from AUB"?**
With the Haversine formula in `utils/distance.js`, using the latitude and longitude of the university and of the dorm. It is the straight-line distance, which is why the page says "(straight line)". Road distance would need a paid routing API, which is out of scope.

**8. Why only one Context?**
`AuthContext` holds what the whole app needs: the user, the token, `login`, `logout` and the unread count. Everything else is either page state, URL state or server data. More global state (Redux, more Contexts) would add complexity this project doesn't need.

**9. Why is the unread count in `AuthContext`?**
The navbar bell and the notifications page both need it, and the bell must update immediately when the page marks something read. They are far apart in the component tree, and the count belongs to the logged-in user (it resets on logout).

**10. What is a controlled input?**
An input whose value comes from React state and whose `onChange` updates that state. React always knows the current value, so validation and submitting are simple. All forms in UniStay use controlled inputs with our own `validators.js`.

## Design choices

**11. Why React, Vite and Tailwind?**
React: components and automatic UI updates; it is the most used library. Vite: very fast dev server and the official recommendation for new React apps. Tailwind: utility classes that match the black-and-white design, no separate CSS per component, and no UI kit that would make the app look generic.

**12. Why did you not use a form library or Redux?**
The project rule is that every line must be explainable. Our forms are small; `useState` + `validators.js` shows exactly how validation works. One Context plus `useFetch` covers all shared data.

**13. Why are the auth screens without the navbar?**
The storyboard draws them as full-page split screens or centered cards. Removing the navigation keeps the user focused on one task (registering, logging in).

**14. How did you make the app responsive?**
Mobile-first Tailwind classes: the base classes are for phones, and `sm:`, `md:`, `lg:` add changes for bigger screens. Examples: the hamburger menu below `md`, the filters panel full-screen on phones and a sidebar on `lg`, the sticky price bar on phones on the details page. Every screen was checked at 375 px wide.

**15. What did you do for accessibility?**
Every input has a `<label>`, icon buttons have `aria-label`, errors use `role="alert"`, the global focus ring for keyboard users, `aria-pressed` on toggle buttons, `aria-current` on the current page/step, hidden text (`sr-only`) where only an icon or color shows the meaning, and real `<button>` / `<a>` elements everywhere.

**16. Where did you follow the ERD, and where not?**
Dorm fields follow the ERD `listings` collection (`location`, `genderPolicy`, `extraCosts`, `photos`, `lastConfirmedAt`…). The user's `gender` follows `users.gender`. Where the API contract in `CLAUDE.md` used different names (flat `city`/`lat`, `gender` with male/female/mixed), I followed the ERD as `CLAUDE.md` says and documented the difference.

## Security

**17. Where is the token stored, and is it safe?**
In `localStorage`, read by the axios interceptor. It is simple and survives a refresh. The risk is XSS: a malicious script on the page could read it. React escapes all text we render, and we never insert raw HTML, which lowers that risk. A safer option for production is an **httpOnly cookie** set by the backend.

**18. Can a student open the admin dashboard by editing `localStorage`?**
They could make the **front end** show the admin page, because `ProtectedRoute` only checks the saved user. But every admin action must call the backend, and the backend checks the token and the role on every request. Front-end protection is for user experience; real security is on the server.

**19. Why does "Forgot password" always show the same message?**
So nobody can use the form to discover which emails have an account (user enumeration). The only error shown is when the server cannot be reached.

**20. How are passwords handled?**
The front end checks the rules (8+ characters, a letter, a number) and sends the password once over HTTPS in production. It is never stored in the browser. The backend will hash it (the ERD has `passwordHash`).

## "What if…" questions

**21. What if the backend is down?**
Every request is in `try/catch` or `useFetch`. `getErrorMessage` shows "Could not reach the server. Please try again later." in a red Alert, pages offer "Try again", and the landing page simply hides the featured section. The app never crashes.

**22. What if two filter changes happen quickly?**
`useFetch` gives every request a key and marks the old request as outdated in the effect's cleanup, so a slow old answer cannot replace the newer results.

**23. What if a dorm is deleted while a student has its link?**
The server (or the mock) answers 404; `useFetch` exposes `errorStatus` 404, and the page shows "Dorm not found" with a link to browse dorms instead of a general error.

**24. What if the verification link is clicked twice?**
The second time the server says it is invalid/used, and the page shows "Link invalid or expired" with a resend form. In development, `useRef` also makes sure React's double effect run (StrictMode) sends the token only once.

**25. What would you improve next?**
See the list below: the real backend, refreshing the user with `getMe`, logging out automatically on a 401 answer, tests, and the remaining 30 screens.

## Known limitations (honest answers)

| Limitation | Why it is like this / plan |
|---|---|
| Login and register are not mocked | Mock mode was introduced for screens 06–08; auth needs the real backend. |
| `getMe` exists but is not used | The user is restored from `localStorage`; later, call `getMe` on startup to refresh the user and detect expired tokens. |
| No automatic logout on `401 Unauthorized` | Add an axios **response** interceptor in `api.js` that calls `logout()` when the token expired. |
| Front-end role checks only hide pages | The backend must check roles on every request. |
| `studentProfile.campus` is not in the login response yet | Needed for "X km from *your* university"; until then the dorm's university is used. |
| Mock changes reset on reload | The fake data lives in memory. |
| No automated tests | Manual testing in the browser after every screen; unit tests for `utils/` would be the first to add. |
| Notifications refresh only on navigation | No websockets or polling (out of scope). |
