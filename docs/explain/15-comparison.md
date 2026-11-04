# Screen 15: Side-by-side comparison

## File map

| File | Job |
|---|---|
| `pages/dorms/CompareDorms.jsx` | The page: reads the ids from the URL, loads the dorms, handles Remove. |
| `pages/dorms/compare/buildCompareRows.js` | Turns the dorms into table rows and finds the best value in each row. |
| `pages/dorms/compare/CompareTable.jsx` | Draws the table, with the sticky first column. |
| `services/dormService.js` | `getDorm`, called once per dorm. |
| `services/userService.js` | `getProfile`, for the student's university. |
| `services/universityService.js` | `getUniversities`. |
| `utils/calculateCost.js` | `calculateMonthlyTotal`, for the true monthly total row. |
| `utils/distance.js` | `getDistanceKm`, for the distance row. |
| `utils/formatDate.js` | `formatDaysAgo`, for the availability row. |
| `utils/constants.js` | `AMENITIES`, `ROOM_TYPES` and `GENDER_POLICIES`. |
| `hooks/useFetch.js` | Loads the data and gives `isLoading`, `error`, `refetch`. |
| `routes/AppRoutes.jsx`, `layout/Sidebar.jsx` | The `/compare` route and its sidebar link. |

## Flow: removing a dorm

1. The student clicks × → **`CompareTable.jsx`** calls `onRemove(dorm._id)`.
2. **`CompareDorms.jsx` → `handleRemove`** makes a new id list and calls `setSearchParams`, so the URL becomes `/compare?ids=1,6`.
3. The URL changed, so React renders the page again and `readIds` gives the new list.
4. `dorms` filters the loaded data with the new ids, so the column disappears at once.
5. **`buildCompareRows`** runs again with fewer dorms, so the "Best" labels update too.
6. `useFetch` sees new ids and loads them again in the background. The loader doesn't show, because we already have those dorms.
7. If only 1 id is left, `hasEnoughDorms` is false and the `EmptyState` shows.

## Key code explained

### `CompareDorms.jsx`: loading all the dorms

```js
const [profile, universities, dorms] = await Promise.all([getProfile(), getUniversities(), Promise.all(ids.map(getDorm))])
```

`ids.map(getDorm)` starts one request per id and gives a list of Promises. The inner `Promise.all` waits for all of them and keeps the same order. The outer one also waits for the profile and universities.

### `CompareDorms.jsx`: no loader after a remove

```js
const dorms = data ? data.dorms.filter((dorm) => ids.includes(dorm._id)) : []
if (isLoading && dorms.length < ids.length) return ...
```

`useFetch` keeps the old data while loading. If it already has every dorm in the URL, the table stays on screen. The loader only shows when a dorm is missing.

### `buildCompareRows.js`: finding the best value

```js
const realNumbers = numbers.filter((number) => number !== null)
const best = findBest(...realNumbers)
const hasWinner = realNumbers.some((number) => number !== best)
```

`null` means a dorm doesn't have that cost, so it can't win. `findBest` is `Math.min` for costs and distance, and `Math.max` for rating. `...` passes the list as separate numbers, which is what `Math.min` needs. If all the numbers are equal, `hasWinner` is false and nothing is highlighted. If two dorms tie and beat the third, both are highlighted.

### `buildCompareRows.js`: the extra cost rows

```js
const names = dorms.flatMap((dorm) => dorm.extraCosts.map((cost) => cost.name))
return [...new Set(names)]
```

Each dorm has its own list of extra costs (from the ERD). `flatMap` joins all the names into one list, and `Set` removes repeats. That gives one row per cost. A dorm without that cost shows "–".

### `CompareTable.jsx`: the sticky first column

```js
const FIRST_COLUMN_CLASSES = 'sticky left-0 z-10 w-32 bg-white px-3 sm:w-48 sm:px-4'
```

```jsx
<section className="overflow-x-auto ...">
  <table className="w-full min-w-[620px] table-fixed border-separate border-spacing-0 ...">
```

- `min-w-[620px]` keeps the table wider than a phone, and `overflow-x-auto` makes only this box scroll. The page itself never scrolls sideways.
- `sticky left-0` keeps the first column in place while the rest scrolls.
- `bg-white` hides the cells that pass under it, and `z-10` keeps it on top.
- `border-separate` is needed because sticky cells lose their borders with the normal table setting.
- `table-fixed` makes all the dorm columns the same width.

### `CompareTable.jsx`: drawing a row

```jsx
{row.cells.map((cell, index) => (
  <td key={dorms[index]._id} ...>
```

There is one cell per dorm, in the same order as `dorms`, so `index` finds the dorm for the `key`.

## React concepts used

- **`useSearchParams`**: the URL is the only place that holds the chosen dorms.
- **`useFetch` with dependencies**: `[ids.join(',')]` reloads when the ids change.
- **Derived values**: `dorms` and the rows are calculated on each render and are not state.
- **Passing a function as a prop**: `onRemove` goes from the page to the table.
- **`.map` and `key`**: columns, rows and cells.
- **Conditional rendering**: the empty state, loader and error, and "Add a dorm" only under 3 dorms.
- **`Link`**: to the dorm details and the wishlist.
- **`ProtectedRoute`**: only a student has a university to measure from, so the page is for students.

## 5 questions my doctor might ask

1. **Why is the logic in `buildCompareRows.js` and not in the table?**
   So the table only draws, and the rules are in one plain function that is easy to read and explain.

2. **How do you decide the "best" value?**
   Lowest for costs and distance, highest for rating. A missing value can't win, and if all are equal nothing is highlighted.

3. **What happens if one dorm fails to load?**
   `Promise.all` fails as a whole, so the page shows one error Alert with Try again. A comparison with a missing dorm would be misleading.

4. **How does it behave on a phone?**
   Only the table box scrolls sideways, and the first column stays in place so the student always sees what each row means.

5. **Why keep the ids in the URL?**
   The Wishlist can link straight here, refreshing keeps the comparison, and Remove only needs to change the URL.
