# Screen 17: Roommate matching

## File map

| File | Job |
|---|---|
| `pages/roommates/RoommateMatching.jsx` | The page: reads the filters, loads the students, scores and sorts them. |
| `pages/roommates/RoommateCard.jsx` | One student: avatar, first name, university, budget, date, match, top 2 traits. |
| `utils/matchScore.js` | The scoring rules: `calculateMatchScore`, `isRoommateProfileReady`. |
| `utils/getInitials.js` | "Lara Khoury" → "LK". |
| `utils/formatPrice.js`, `utils/formatDate.js` | "$420" and "Feb 1, 2027". |
| `utils/constants.js` | `ROOMMATE_BUDGET_OPTIONS`, `STUDY_YEARS`. |
| `services/roommateService.js` | `getRoommates(filters)`. |
| `services/userService.js` | `getProfile`: my roommate profile, university and gender. |
| `services/universityService.js` | `getUniversities`. |
| `hooks/useFetch.js` | Loads the data again when a filter changes. |
| `pages/student/Profile.jsx` | `?tab=roommate` opens the Roommate profile tab. |
| `routes/AppRoutes.jsx` | The `/roommates` route, and a placeholder for `/roommates/:userId` until screen 18. |

## Flow: changing a filter

1. The student picks "Up to $400" → **`RoommateMatching.jsx` → `updateFilter('maxBudget', '400')`**.
2. `setSearchParams` changes the URL to `/roommates?maxBudget=400`.
3. `maxBudget` is a dependency of **`useFetch`**, so it runs **`loadRoommates`** again. The old cards stay on screen meanwhile.
4. **`getProfile`** and **`getUniversities`** load, then **`roommateService.getRoommates({ university, maxBudget, gender })`**.
5. The answer arrives, and **`calculateMatchScore`** gives each student a score.
6. `.sort` puts the highest score first, and **`RoommateCard`** draws each one.

## Key code explained

### `matchScore.js`: the shape of every rule

```js
const budgetGap = Math.abs(mine.budget - other.budget)
if (budgetGap <= 50) {
  score += 25
  matches.push('Similar budget')
}
```

`Math.abs` removes the minus sign, so it doesn't matter who has the bigger budget. Each rule adds points, and adds a sentence to `matches` or `differences`.

### `matchScore.js`: the points

| Rule | Points | How it works |
|---|---|---|
| Budget | 25 | Gap up to $50: 25. Up to $100: 15. Up to $200: 5. More: 0. |
| Sleep schedule | 20 | Same: 20. One is flexible: 10. Different: 0. |
| Cleanliness | 20 | Same rating: 20. 1 apart: 12. 2 apart: 5. More: 0. |
| Smoking | 15 | Same: 15. Different: 0. |
| Guests | 10 | Same: 10. Different: 0. |
| Study habits | 10 | Same: 10. Different: 0. |

The full points add up to 100, so the score reads as a percentage. Example with the mock student and Lara: 25 + 20 + 12 + 15 + 10 + 10 = **92%**.

### `matchScore.js`: when a profile is ready

```js
if (!roommateProfile?.lookingForRoommate) return false
const { budget, sleepSchedule, cleanliness, studyHabits } = roommateProfile
return Boolean(budget && sleepSchedule && cleanliness && studyHabits)
```

`?.` avoids a crash when a new student has no roommate profile. Without these answers, there is nothing to compare, so the page shows the setup banner.

### `RoommateMatching.jsx`: same gender only

```js
const roommates = await getRoommates({ university: universityInUrl ?? profile.university, maxBudget, gender: profile.gender })
```

Roommates share a bedroom, and dorms in Lebanon are mostly boys-only or girls-only, so a match of another gender couldn't live together. It's also safer. There is no gender filter on the screen, and the real backend must enforce this rule too.

`??` uses the right side only when the left is `null`. So no university in the URL means my own university, but an empty one (`?university=`) stays empty, which means all universities.

### `RoommateMatching.jsx`: scoring and sorting

```js
.map((roommate) => ({ roommate, ...calculateMatchScore(profile.roommateProfile, roommate.roommateProfile) }))
.sort((first, second) => second.score - first.score)
```

`.map` makes one object per student with `roommate`, `score`, `matches` and `differences`. `.sort` puts the bigger score first. The score is calculated here, not on the backend, as the project contract says.

### `RoommateCard.jsx`: first name and top traits

```jsx
{roommate.fullName.split(' ')[0]}
```

```jsx
{matches.slice(0, TOP_TRAITS).map((trait) => ...)}
```

Only the first name shows, for privacy. `matches` is built from the biggest rule to the smallest, so the first two are the strongest.

### `RoommateCard.jsx`: the whole card is a link

```jsx
<article className="relative ...">
  <Link to={`/roommates/${roommate._id}`} className="after:absolute after:inset-0 ...">
```

`after:inset-0` stretches an invisible part of the link over the card, because the card is `relative`. The same trick is used in `DormCard`.

## React concepts used

- **`useSearchParams`**: the filters live in the URL, so a refresh or a link keeps them.
- **`useFetch` with dependencies**: `[universityInUrl, maxBudget]` reloads when a filter changes.
- **Derived values**: `matches` is calculated on each render and is not state.
- **Props**: the page gives `RoommateCard` the student, score, traits and university name.
- **Conditional rendering**: the banner, the empty state, or the cards.
- **`.map` and `key`**: cards and trait chips.
- **Fragment**: `<>...</>` groups the filters and the cards.
- **`ProtectedRoute`**: only students can open the page.

## 5 questions my doctor might ask

1. **How is the match score calculated?**
   Six simple rules: budget 25, sleep 20, cleanliness 20, smoking 15, guests 10, study habits 10. It's in `utils/matchScore.js`, with no AI, so every point can be explained.

2. **Why are those the biggest weights?**
   Budget comes first because roommates must afford the same home. Sleep and cleanliness cause the most daily problems. Guests and study habits are easier to agree on.

3. **Why same gender only?**
   Roommates share a bedroom and dorms in Lebanon are mostly split by gender, so it matches how students really live, and it's safer. The backend must enforce it, because a filter in the browser can be changed.

4. **Why must I fill in my own profile first?**
   The score compares two profiles, so without mine there's nothing to compare. Also, a student only sees others if they're visible too. The banner links straight to the Roommate profile tab.

5. **Why only the first name and no phone number?**
   Privacy. The API only sends public fields, and the phone appears only after a roommate request is accepted.
