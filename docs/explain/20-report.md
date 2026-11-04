# Screen 20: Report

## File map

| File | Job |
|---|---|
| `pages/reports/Report.jsx` | The page: reads the URL, shows what is reported, the reasons and the details. |
| `pages/reports/ReportSent.jsx` | The success screen with the thank-you message and Back. |
| `pages/dorms/DormDetails.jsx` | Has the "Report listing" link. |
| `pages/roommates/RoommateProfile.jsx` | Has the "Report user" link (screen 18). |
| `services/reportService.js` | `createReport`. |
| `services/dormService.js` | `getDorm`, for the dorm's title. |
| `services/roommateService.js` | `getRoommate`, for the student's first name. |
| `utils/constants.js` | `REPORT_REASONS`: one list for dorms and one for users. |
| `hooks/useFetch.js` | Loads the name and gives `isLoading`, `error`, `errorStatus`. |
| `routes/AppRoutes.jsx` | `/report/:type/:id`, for anyone logged in. |

## Flow: reporting a listing

1. The student clicks "Report listing" on the dorm page → `/report/dorm/2`.
2. **`ProtectedRoute`** checks they are logged in. If not, it sends them to `/login`.
3. **`Report.jsx`** reads `type` and `id` with `useParams`, and takes the matching list from **`REPORT_REASONS[type]`**.
4. **`useFetch`** runs **`loadTargetName`**, which calls **`getDorm`** and gives back the title.
5. The student picks a reason and presses Submit report → **`handleSubmit`** → **`validate(form)`**.
6. If it passes, **`reportService.createReport({ targetType, targetId, reason, details })`** → **`api.js`** → `POST /api/reports`.
7. On success, `setIsSent(true)` makes the page show "Thanks, our admin team will review it" and a Back link.
8. On failure, `catch` shows an `Alert`, and the form keeps what was typed.

## Key code explained

### `Report.jsx`: one page for two types

```js
const { type, id } = useParams()
const reasons = REPORT_REASONS[type]
```

`REPORT_REASONS` is an object with `dorm` and `user` lists, so `[type]` picks the right one. If the URL has another type, like `/report/banana/1`, `reasons` is `undefined` and the page shows an empty state.

### `Report.jsx`: loading the right name

```js
if (type === 'dorm') {
  const dorm = await getDorm(id)
  return dorm.title
}
const user = await getRoommate(id)
return user.fullName.split(' ')[0]
```

The page only needs a name to show. For a user it's the first name, for privacy.

### `Report.jsx`: details are sometimes required

```js
if (!form.reason) errors.reason = 'Choose a reason'
if (form.reason === OTHER_REASON && !form.details.trim()) errors.details = 'Tell us what is wrong'
```

"Other" says nothing by itself, so it needs details. The other reasons are clear on their own. The label changes too, between "(required)" and "(optional)". `trim()` means spaces alone don't count. The limit of 500 comes from `maxLength`, with a counter under the box.

### `Report.jsx`: the radio list

```jsx
<input type="radio" name="reason" value={reason.value} checked={form.reason === reason.value}
  onChange={() => setForm({ ...form, reason: reason.value })} className="h-4 w-4 accent-black" />
```

The same `name` makes them one group, so only one can be chosen. `checked` comes from state, so it's a controlled input. The `<fieldset>` and `<legend>` tell screen readers that these options belong to "Reason".

### `Report.jsx`: the success screen

```js
if (isSent) return <ReportSent targetName={targetName} backPath={backPath} />
```

This is an early return. Once the report is sent, the page draws **`ReportSent`** instead of the form, with no new URL. So a refresh shows the form again, and it can't resend by itself.

### `Report.jsx`: where Back goes

```js
const backPath = type === 'dorm' ? `/dorms/${id}` : `/roommates/${id}`
```

Back and Cancel return to the dorm or student the report is about.

### `DormDetails.jsx`: the link

```jsx
<Link to={`/report/dorm/${dorm._id}`} ...>Report listing</Link>
```

It's small and placed under the request form, so it's easy to find but doesn't compete with the main button.

## React concepts used

- **`useParams`**: reads `type` and `id` from the URL.
- **`useState`**: `form`, `errors`, `errorMessage`, `isSending`, `isSent`.
- **`useFetch`**: loads the name. `[type, id]` are its dependencies.
- **Controlled inputs**: the radio buttons and the textarea.
- **Conditional rendering**: early returns for the empty state, loading, error and success.
- **`.map` and `key`**: one radio button per reason.
- **`async` / `await`**: `loadTargetName` and `handleSubmit`.
- **`ProtectedRoute`**: without `allowedRoles`, any logged-in user can open it.

## 5 questions my doctor might ask

1. **Who can report, and what?**
   Anyone logged in can report a dorm or a user. The type is in the URL, and each type has its own list of reasons in `constants.js`.

2. **Why must the student log in?**
   So reports can't be sent by anonymous visitors in large numbers, and the admin knows who sent one. The student's identity stays private from the person reported.

3. **Why are details only required for "Other"?**
   The other reasons explain themselves, but "Other" says nothing, so the admin would have no information.

4. **What happens to the report after it's sent?**
   The backend saves it for the admin team to review. The admin screens aren't part of this task.

5. **What if the dorm or person doesn't exist?**
   The server answers 404, so `errorStatus` is 404 and the page shows an empty state. Other failures show an Alert with Try again.
