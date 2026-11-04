# Screen 10: Profile & preferences

## File map

| File | Job |
|---|---|
| `pages/student/Profile.jsx` | Loads the profile and universities, shows the tabs, keeps all four tabs on the page. |
| `pages/student/profile/PersonalInfo.jsx` | Name, phone, university, major, year, gender, read-only email, initials avatar. |
| `pages/student/profile/HousingPreferences.jsx` | Max budget, room types, cities, amenities, transport mode. |
| `pages/student/profile/RoommateProfile.jsx` | The toggle and the roommate fields, with a 300-character bio. |
| `pages/student/profile/Security.jsx` | Change password, with the live rules checklist. |
| `components/ui/Tabs.jsx` | The tab buttons. |
| `components/ui/CheckboxGroup.jsx` | A multiple-choice list of checkboxes. |
| `components/ui/StarRating.jsx` | Cleanliness from 1 to 5. |
| `components/common/PasswordRules.jsx` | Live password checklist. |
| `context/AuthContext.jsx` | New `updateUser(changes)`. |
| `services/userService.js` | `getProfile`, `updateProfile`, `updatePreferences`, `updateRoommateProfile`, `changePassword`. |
| `utils/validators.js` | Phone and password rules. |
| `utils/getInitials.js` | "Nour Assaf" → "NA" (moved here from `OwnerCard`). |
| `utils/formatDate.js` | `getTodayText` (moved here from `RequestForm`). |
| `utils/constants.js` | `GENDERS`, `STUDY_YEARS`, `ROOM_TYPES`, `CITIES`, `AMENITIES`, `TRANSPORT_MODES`, `SLEEP_SCHEDULES`, `STUDY_HABITS`. |

## Flow: saving personal info

1. The student changes their name → **`PersonalInfo.jsx` → `handleChange`** updates `form`.
2. They click **Save personal info** → **`handleSubmit`** stops the page reload with `preventDefault`.
3. Spaces are removed from the phone and **`validate(cleanForm)`** checks every field, using `isValidLebanesePhone` from **`validators.js`**.
4. If there are errors, they show under the fields and the function stops.
5. `setIsLoading(true)` → the button shows "Saving..." and is disabled.
6. **`userService.js` → `updateProfile(changes)`** → mock data, or `PUT /api/users/me` through **`api.js`**.
7. **`AuthContext.jsx` → `updateUser(changes)`** updates `localStorage` and state.
8. Every component using `useAuth()` re-renders, so the name in **`Sidebar.jsx`** changes at once.
9. `setSuccessMessage(...)` shows the green Alert. A failure goes to `catch` → `getErrorMessage` → a red Alert.

## Key code explained

### `Profile.jsx`: hidden instead of removed

```jsx
<div hidden={activeTab !== 'personal'}><PersonalInfo profile={data.profile} universities={data.universities} /></div>
```

- All four tabs are always on the page; `hidden` only stops showing the inactive ones.
- A component that stays on the page keeps its state, so unsaved changes survive switching tabs.
- If we rendered only the active tab, its `useState` would start again from the old profile each time.

### `Profile.jsx`: opening one tab from a link

```js
const tabInLink = searchParams.get('tab')
const [activeTab, setActiveTab] = useState(tabs.some((tab) => tab.value === tabInLink) ? tabInLink : 'personal')
```

Recommendations links to `?tab=housing`, and the roommate screens link to `?tab=roommate`. If the name isn't a real tab, the page opens Personal info, so no tab ends up empty.

### `AuthContext.jsx`: `updateUser`

```js
const updateUser = (changes) => {
  const newUser = { ...user, ...changes }
  localStorage.setItem('user', JSON.stringify(newUser))
  setUser(newUser)
}
```

Copy the user and replace only the changed fields. `localStorage` keeps them after a refresh, and `setUser` re-renders everything that shows the user.

### `PersonalInfo.jsx`: year as text and as a number

```js
year: profile.year ? String(profile.year) : '',
```

```js
const changes = { ...cleanForm, year: Number(cleanForm.year) }
```

A `<select>` works with text, but the API stores a number, so we convert in both directions.

### `RoommateProfile.jsx`: disabling many fields at once

```jsx
<fieldset disabled={!form.lookingForRoommate} className="space-y-5 disabled:opacity-60">
```

A disabled `<fieldset>` disables every input inside it, so we don't need `disabled` on each field.

```js
const formErrors = form.lookingForRoommate ? validate(form) : {}
```

With the toggle off, the student can't edit the fields, so we don't validate them.

### `RoommateProfile.jsx`: the switch

```jsx
<input type="checkbox" role="switch" ... className="peer sr-only" />
<span className="... peer-checked:bg-black ... peer-checked:after:translate-x-5" aria-hidden="true" />
```

The real control is a hidden checkbox, so the keyboard and screen readers work. Tailwind's `peer-checked:` styles the visible track when the checkbox before it is on.

### `RoommateProfile.jsx`: the bio counter

```jsx
<textarea ... maxLength={MAX_BIO_LENGTH} value={form.bio} ... />
<p>{form.bio.length} / {MAX_BIO_LENGTH}</p>
```

`maxLength` stops typing at 300. The counter is a value calculated from state, so it updates on every key press.

### `CheckboxGroup.jsx`

```js
const newSelected = selected.includes(value)
  ? selected.filter((item) => item !== value)
  : [...selected, value]
```

If the value is already selected, remove it; otherwise add it. This always makes a **new** array, as React state requires.

### `Security.jsx`

```js
else if (form.newPassword === form.currentPassword) formErrors.newPassword = 'The new password must be different'
```

```js
setForm(EMPTY_FORM)
```

After a successful change the fields are emptied, so passwords don't stay on the screen.

## React concepts used

- **Controlled inputs**: every field takes its value from `form` and updates it in `onChange`.
- **`useState`**: each tab has its own `form`, `errors`, `isLoading` and messages.
- **Props**: `profile`, `universities` and `preferences` give each tab its starting values.
- **Default props**: `preferences = {}` for a new student with no preferences yet.
- **Context**: `updateUser` changes the user for the whole app.
- **Custom hook**: `useFetch(loadProfilePage, [])` with `Promise.all` loads the page data.
- **Conditional rendering**: Alerts and errors appear only when they have a value.
- **`.map` and `key`**: `CheckboxGroup` options and `Tabs`.
- **Computed keys**: `[name]: value` in `handleChange`.

## 5 questions my doctor might ask

1. **Why does each tab have its own Save button and state?**
   Each tab calls a different API endpoint with different rules. A mistake in one tab can't block saving another, and each file stays short.

2. **Why update `AuthContext` after saving?**
   The sidebar reads the name from `AuthContext`, not from the server. Without `updateUser`, the old name would stay until the next login.

3. **Why is the email read-only?**
   The email is the login identity and is verified, and the profile API doesn't accept it. Changing it would need its own verification flow.

4. **Is the 300-character limit safe if someone bypasses the page?**
   No. `maxLength` only helps normal users, so the backend must check the length again. The same is true of all front-end validation.

5. **Why must the current password be sent to change it?**
   So someone using a logged-in computer that was left open can't take over the account. The backend checks it against the saved hash.
