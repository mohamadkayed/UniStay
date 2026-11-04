# Screen 13: Recommendations

## File map

| File | Job |
|---|---|
| `pages/student/Recommendations.jsx` | The page: loads the data, ranks the dorms, shows the top 12. |
| `pages/student/PreferenceChips.jsx` | The "Based on:" row with the student's choices. |
| `utils/scoreDorm.js` | All the scoring rules: `scoreDorm`, `rankDorms`, `hasHousingPreferences`. |
| `utils/calculateCost.js` | The dorm's true monthly cost, used for the budget check. |
| `utils/distance.js` | Straight-line km from the university to the dorm. |
| `utils/formatDate.js` | `getDaysAgo`, used for how fresh a listing is. |
| `services/dormService.js` | New `getDormsForStudent`: dorms at the university and in the preferred cities. |
| `services/userService.js` | `getProfile`: the preferences and gender. |
| `services/universityService.js` | `getUniversities`. |
| `components/common/DormCard.jsx` | Got optional `matchScore` and `reasons` props. |
| `hooks/useFetch.js` | Loads the data and gives `isLoading`, `error`, `refetch`. |
| `hooks/useSavedDorms.js` | The heart button on each card. |
| `pages/student/StudentDashboard.jsx` | "Recommended for you" now shows the top 3 from the same logic. |
| `pages/student/Profile.jsx` | `?tab=housing` opens the preferences tab directly. |
| `routes/AppRoutes.jsx` | The real `/student/recommendations` route. |

## Flow: opening the page

1. The student clicks Recommendations → **`AppRoutes.jsx`** checks the role with `ProtectedRoute` and shows **`Recommendations.jsx`**.
2. **`useFetch(loadRecommendations, [])`** runs **`loadRecommendations`**, and a loader shows.
3. **`userService.getProfile`** runs first, because the next step needs the profile.
4. **`dormService.getDormsForStudent(profile)`** runs one **`getDorms`** search per preferred city and one for the university, then removes repeated dorms. **`getUniversities`** runs at the same time.
5. The page checks **`hasHousingPreferences(profile)`**. With no budget, it shows the `EmptyState` with a link to `/student/profile?tab=housing`.
6. **`scoreDorm.js` → `rankDorms`** calls **`scoreDorm`** for each dorm, drops the excluded ones, and sorts by score.
7. `.slice(0, 12)` keeps the top 12, and each one goes into **`DormCard`** with `matchScore` and `reasons`.

## Key code explained

### `scoreDorm.js`: the weights

```js
const WEIGHTS = {
  budget: 35,
  distance: 25,
  roomType: 15,
  amenities: 15,
  freshness: 10,
}
```

They add up to 100, so the score reads as a percentage. Budget is the biggest because affordability is the reason UniStay exists.

### `scoreDorm.js`: who is excluded

```js
if (!canLiveThere(dorm, profile.gender) || dorm.availability === 'full') return null
```

Gender gets no points because it isn't a preference: the student either can live there or can't. A full dorm is also excluded because it can't be rented. `null` means "don't show this dorm".

### `scoreDorm.js`: budget

```js
if (monthlyTotal <= maxBudget) {
  score += WEIGHTS.budget
  reasons.push('Within your budget')
} else if (monthlyTotal <= maxBudget * OVER_BUDGET_LIMIT) {
  score += Math.round(WEIGHTS.budget / 2)
}
```

We compare the true monthly cost and not only the rent. Within budget gets 35. Up to 20% over gets half (18), because a student may stretch a little. There is no reason chip for being over budget.

### `scoreDorm.js`: distance in steps

```js
if (km <= 1) return 25
if (km <= 3) return 18
if (km <= 5) return 10
if (km <= 10) return 5
return 0
```

Steps are easy to explain: within 1 km gets all the points, and farther gets fewer.

### `scoreDorm.js`: amenities as a share

```js
score += Math.round((matchedAmenities / amenities.length) * WEIGHTS.amenities)
```

Having 1 of 2 wanted amenities gives half of 15, rounded to 8. If the student chose no amenities, any dorm is fine, so it gets the full 15 but no chip.

### `scoreDorm.js`: sorting

```js
return ranked.sort((first, second) => second.score - first.score)
```

`sort` compares two items at a time. `second - first` puts the bigger score first.

### `dormService.js`: each dorm only once

```js
return dorms.filter((dorm, index) => dorms.findIndex((item) => item._id === dorm._id) === index)
```

A dorm can come from both the university search and the city search. `findIndex` gives the first place it appears, so only that first copy is kept.

### `DormCard.jsx`: optional badge and chips

```jsx
{matchScore !== undefined && (
  <span className="...">{matchScore}% match</span>
)}
```

Other pages don't pass `matchScore`, so their cards don't change. The check is `!== undefined` so a score of 0 still shows. `reasons.slice(0, 3)` shows the top 3, and the strongest come first because `scoreDorm` adds them from the biggest weight to the smallest.

### `Profile.jsx`: opening one tab from a link

```js
const tabInLink = searchParams.get('tab')
const [activeTab, setActiveTab] = useState(tabs.some((tab) => tab.value === tabInLink) ? tabInLink : 'personal')
```

The link can name a tab. If the name isn't a real tab, the page opens Personal info, so no tab ends up empty.

## React concepts used

- **`useFetch`**: loads everything once and gives the loading and error states.
- **Custom hook**: `useSavedDorms` keeps the heart button's logic out of the page.
- **Derived values**: `recommendations` is calculated on each render and is not state.
- **Props**: `matchScore` and `reasons` go into `DormCard`. They are optional, so other pages are unaffected.
- **Conditional rendering**: empty state, no matches, or the grid.
- **`.map` and `key`**: one card per dorm, one chip per reason.
- **`useSearchParams`**: `Profile` reads `?tab=housing`.
- **Fragment**: `<>...</>` groups the chips and the grid.
- **`ProtectedRoute`**: only a logged-in student can open the page.

## 5 questions my doctor might ask

1. **How is the match score calculated?**
   Budget 35, distance 25, room type 15, amenities 15, freshness 10, which adds up to 100. It's plain rules in `utils/scoreDorm.js`, with no AI.

2. **Why is gender not part of the score?**
   It's a requirement, not a preference. A student can't live in a dorm for another gender, so that dorm is removed and not just scored lower.

3. **Why calculate the score in the frontend?**
   The project contract says so. The rules are simple, the student's profile and the dorm list are already loaded, and the backend only needs to return dorms.

4. **What if the student has no preferences?**
   `hasHousingPreferences` checks for a budget. Without one, the page shows an empty state with a link that opens the Housing preferences tab directly. The dashboard does the same.

5. **How do the dashboard and this page stay the same?**
   Both call `getDormsForStudent` and `rankDorms`. The page keeps the top 12 and the dashboard keeps the top 3, so there is one set of rules.
