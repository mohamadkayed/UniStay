# Screen 12: Commute comparison

## File map

| File | Job |
|---|---|
| `pages/dorms/CommuteComparison.jsx` | The page: reads the URL, loads the data, works out the rows, shows the sections. |
| `pages/dorms/commute/CommuteControls.jsx` | University select, trips input, and dorm checkboxes. |
| `pages/dorms/commute/CommuteSummary.jsx` | The two cards at the top: Fastest and Cheapest. |
| `pages/dorms/commute/CommuteTable.jsx` | The table, shown on desktop only. |
| `pages/dorms/commute/CommuteCards.jsx` | The same rows as cards, shown on phones and tablets. |
| `pages/dorms/commute/CommuteOption.jsx` | One cell: time, cost, and the black Fastest/Cheapest labels. |
| `pages/dorms/commute/CommuteTimeBars.jsx` | The "Time to campus" bars. |
| `utils/commute.js` | All the formulas: time, monthly cost, fastest, cheapest. |
| `utils/distance.js` | Straight-line km between two points (Haversine). |
| `utils/constants.js` | `TRANSPORT_MODES`: the speed and fare of each mode. |
| `utils/calculateCost.js` | `toAmount` turns the typed trips into a safe number. |
| `components/ui/CheckboxGroup.jsx` | Got a new optional `maxSelected` prop. |
| `services/userService.js` | `getProfile`, `getSavedDorms`. |
| `services/universityService.js` | `getUniversities`. |
| `services/dormService.js` | `getDorm`, for dorms in `?ids=` that are not saved. |
| `hooks/useFetch.js` | Loads everything and gives `isLoading`, `error`, `refetch`. |
| `routes/AppRoutes.jsx` | The `/commute` route, for students only. |
| `layout/Sidebar.jsx` | The new "Commute" link. |

## Flow: ticking another dorm

1. The student ticks a box → **`CheckboxGroup.jsx` → `handleToggle`** makes the new list of ids and calls `onChange`.
2. **`CommuteControls.jsx`** passes it on with `onDormsChange`.
3. **`CommuteComparison.jsx` → `updateParam('ids', ids.join(','))`** calls `setSearchParams`, so the URL becomes `/commute?ids=2,1`.
4. The URL changed, so React renders the page again. No new request is sent, because the dorms are already loaded.
5. `chosenDorms` is worked out again from the URL.
6. **`commute.js` → `buildCommuteRows`** gets each dorm's distance with **`distance.js` → `getDistanceKm`**. For each mode, it calls `estimateMinutes` and `estimateMonthlyCost`.
7. **`findFastestOption`** and **`findCheapestOption`** pick the winners from all the options.
8. **`CommuteSummary`**, **`CommuteTable`**, **`CommuteCards`** and **`CommuteTimeBars`** show the result.

## Key code explained

### `commute.js`: the two formulas

```js
export function estimateMinutes(km, speedKmh) {
  return Math.max(1, Math.round((km / speedKmh) * 60))
}
```

Time = distance ÷ speed. That gives hours, so × 60 gives minutes. `Math.max(1, ...)` means a very short trip shows 1 min and not 0.

```js
export function estimateMonthlyCost(km, mode, tripsPerWeek) {
  const costPerTrip = mode.farePerTrip + mode.costPerKm * km
  return Math.round(costPerTrip * tripsPerWeek * WEEKS_PER_MONTH)
}
```

A service taxi or van has a fixed fare and `costPerKm` is 0. A car has no fare but costs per km. Walking has both at 0. Example: a van at $1 × 10 trips × 4 weeks = $40.

### `commute.js`: when walking is too far

```js
isPractical: mode.value !== 'walk' || minutes <= MAX_WALK_MINUTES,
```

Walking is always $0, so without this rule it would be "cheapest" even for a 6-hour walk. Above 30 minutes it still shows the time, but says "Too far to walk" and can't win.

### `commute.js`: choosing a winner with `reduce`

```js
return options.filter((option) => option.isPractical).reduce((best, option) => {
  const isBetter = option.monthlyCost < best.monthlyCost || (option.monthlyCost === best.monthlyCost && option.minutes < best.minutes)
  return isBetter ? option : best
})
```

`filter` removes the walks that are too far. `reduce` goes through the list and keeps the best one so far. If two cost the same, the faster one wins. So when every walk costs $0, the closest dorm wins.

### `CommuteComparison.jsx`: the URL holds the choices

```js
const chosenIds = searchParams.has('ids') ? linkedIds : data.dorms.slice(0, MAX_DORMS_TO_COMPARE).map((dorm) => dorm._id)
```

With no `ids` in the URL, the page starts with the first 3 saved dorms. `has` is used because `?ids=` (empty) means the student unticked everything, and we must not tick them again.

### `CommuteComparison.jsx`: a wrong id doesn't break the page

```js
const linkedDorms = await Promise.all(missingIds.map((id) => getDorm(id).catch(() => null)))
```

`Promise.all` fails if one request fails. The `.catch` turns a failed dorm into `null`, and `filter(Boolean)` removes it later.

### `CommuteOption.jsx`: finding the highlighted cell

```js
const isFastest = option === fastest
```

`findFastestOption` returns one of the same objects, not a copy. `===` on objects checks whether they are the same object, so exactly one cell matches, even when two dorms have the same numbers.

### `CommuteTable.jsx` and `CommuteCards.jsx`: table or cards

```jsx
<section className="hidden ... lg:block">   // table
<div className="space-y-4 lg:hidden">       // cards
```

Both are always in the page, and Tailwind shows only one, based on the screen width. Both get the same `rows`, so no math is repeated.

### `CheckboxGroup.jsx`: the limit of 3

```js
const isDisabled = !isChecked && selected.length >= maxSelected
```

When 3 are ticked, the other boxes are disabled. Ticked boxes stay active so the student can untick one. Other screens don't pass `maxSelected`, and comparing with `undefined` gives false, so they don't change.

## React concepts used

- **`useSearchParams`**: the university and the dorm ids live in the URL.
- **`useState`**: only `tripsPerWeek`, as text, because it is a controlled input.
- **`useFetch`**: one call loads the profile, universities and dorms with `Promise.all`.
- **Derived values**: rows, fastest and cheapest are calculated on each render and are not state.
- **Props**: the page passes values and callbacks (`onDormsChange`) down to `CommuteControls`.
- **Reusing a component**: `CommuteOption` is used by both the table and the cards.
- **`.map` and `key`**: one row per dorm and one cell per mode.
- **Fragment**: `<>...</>` groups the four result sections without an extra div.
- **Inline style**: only for bar widths, because they are calculated values.
- **`ProtectedRoute`**: only a logged-in student can open `/commute`.

## 5 questions my doctor might ask

1. **How do you calculate the time and the cost?**
   Time = distance ÷ average speed. Monthly cost = cost of one trip × trips per week × 4 weeks. Both are in `utils/commute.js`, and the speeds and fares are in `constants.js`.

2. **How accurate is it?**
   It's an estimate. The distance is a straight line (Haversine) and real roads are longer. Real routing APIs are out of scope, and the page says so in a clear note.

3. **Why is the choice in the URL and not in state?**
   So a link like `/commute?ids=1,3` opens that exact comparison, and refreshing keeps the choice. Other screens can link here too.

4. **Why does walking not always win as cheapest?**
   Walking is $0, but a walk over 30 minutes isn't a real option. `isPractical` removes it from the cheapest choice, while the table still shows the time.

5. **What happens if the backend is down or an id is wrong?**
   If loading fails, `useFetch` gives an `error` and the page shows an Alert with Try again. A wrong dorm id is skipped and the other dorms still show.
