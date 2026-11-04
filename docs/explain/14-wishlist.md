# Screen 14: Wishlist

## File map

| File | Job |
|---|---|
| `pages/student/SavedDorms.jsx` | The page: loads the saved dorms, sorts them, handles Remove and Select. |
| `pages/student/CompareBar.jsx` | The sticky black bar with the Commute and Compare links. |
| `components/common/DormCard.jsx` | One dorm with its true monthly total. Got optional `className` and `children` props. |
| `services/userService.js` | `getSavedDorms`, `toggleSaveDorm`, `getProfile`. |
| `services/universityService.js` | `getUniversities`, to measure the distance to campus. |
| `utils/calculateCost.js` | `calculateMonthlyTotal`, for the card and the price sort. |
| `utils/distance.js` | `getDistanceKm`, for the card and the distance sort. |
| `utils/constants.js` | `SAVED_SORT_OPTIONS`: the three sort choices. |
| `hooks/useFetch.js` | Loads the data and gives `isLoading`, `error`, `refetch`. |
| `routes/AppRoutes.jsx` | The `/student/wishlist` route, and a "coming soon" page at `/compare`. |

## Flow: removing a dorm

1. The student clicks Remove → **`SavedDorms.jsx` → `handleRemove(dormId)`**.
2. `setRemovingId(dormId)` makes that button show a spinner and stay disabled, so a double click can't save the dorm again.
3. **`userService.toggleSaveDorm(dormId)`** → **`api.js`** → `POST /api/users/saved/:dormId` (or the mock list in mock mode).
4. On success, `setRemovedIds` adds the id and `setSelectedIds` takes it out of the selection.
5. React renders again. `dorms` is worked out again without that dorm, so the card disappears with no reload.
6. On failure, `catch` saves the message in `removeError`, the `Alert` shows it, and the dorm stays.
7. `finally` runs either way and `setRemovingId(null)` ends the spinner.

## Key code explained

### `SavedDorms.jsx`: hiding removed dorms

```js
const dorms = savedDorms
  .filter((dorm) => !removedIds.includes(dorm._id))
  .map((dorm) => (university ? { ...dorm, distanceKm: getDistanceKm(university, dorm.location) } : dorm))
```

The loaded list never changes. `removedIds` says what to hide, so the list is calculated on each render. `.map` adds `distanceKm`, which `DormCard` shows and the distance sort uses. `{ ...dorm }` makes a copy, so the loaded data isn't changed.

### `SavedDorms.jsx`: sorting

```js
function sortDorms(dorms, sort) {
  if (sort === 'price') return [...dorms].sort((first, second) => getMonthlyTotal(first) - getMonthlyTotal(second))
  if (sort === 'distance') return [...dorms].sort((first, second) => first.distanceKm - second.distanceKm)
  return [...dorms].reverse()
}
```

`sort` and `reverse` change the array they are called on, so `[...dorms]` makes a copy first. `first - second` puts the smaller number first. "Price" uses the true monthly total, not only the rent. "Recently saved" reverses the list because it arrives oldest first.

### `SavedDorms.jsx`: the limit of 3

```js
const isSelected = selectedIds.includes(dorm._id)
const isSelectionFull = !isSelected && selectedIds.length >= MAX_SELECTED
```

When 3 are selected, the other checkboxes are disabled. Selected ones stay active so the student can unselect one.

### `SavedDorms.jsx`: select or unselect

```js
setSelectedIds(selectedIds.includes(dormId) ? selectedIds.filter((id) => id !== dormId) : [...selectedIds, dormId])
```

If the id is in the list, `filter` makes a new list without it. If not, the spread makes a new list with it added. React only notices a new array, so we never use `push`.

### `DormCard.jsx`: adding buttons from outside

```jsx
{children && <div className="relative z-10 border-t border-neutral-100 pt-3">{children}</div>}
```

Whatever the page puts between `<DormCard>` and `</DormCard>` arrives as `children`. The title link is stretched over the whole card, so `relative z-10` lifts the buttons above it. Without that, clicking Remove would open the dorm.

### `CompareBar.jsx`: the sticky bar

```jsx
if (selectedIds.length === 0) return null
const ids = selectedIds.join(',')
```

Returning `null` draws nothing. `join` turns `['4', '1']` into `4,1`, which goes into `/compare?ids=4,1` and `/commute?ids=4,1`. `sticky bottom-4` keeps the bar on screen while scrolling. Compare only appears from 2 dorms, because comparing one dorm means nothing.

## React concepts used

- **`useState`**: `removedIds`, `selectedIds`, `sort`, `removingId` and `removeError`.
- **Derived values**: `dorms` and the sorted list are calculated on each render.
- **`children` prop**: the page adds its own controls inside `DormCard`.
- **Props**: `CompareBar selectedIds={selectedIds}`.
- **Controlled inputs**: the checkbox uses `checked` and the sort uses `value`, both from state.
- **Immutable updates**: new arrays with `filter` and spread, never `push`.
- **Conditional rendering**: the empty state, the bar, and the sort select.
- **`useFetch`**: one call loads the profile, universities and saved dorms with `Promise.all`.
- **`Link`**: the bar goes to other screens without reloading the app.

## 5 questions my doctor might ask

1. **How does a dorm disappear without a reload?**
   After the server confirms, its id goes into `removedIds`. State changed, so React renders again, and the list is calculated without that dorm.

2. **Why not remove it before the server answers?**
   If the request failed, the dorm would have to come back. Waiting means the screen only changes when the removal really happened, and a failure shows an Alert.

3. **Why is the selection not in the URL, like on the Commute screen?**
   It is only useful while the student is on this page. It goes into the URL when they click Compare or Commute, because those screens need it.

4. **How does "Recently saved" work?**
   The saved list arrives oldest first, so reversing it puts the newest first. The backend must keep that order, because a dorm has no saved date in the API contract.

5. **Why does the price sort use the total and not the rent?**
   UniStay's main idea is the true cost. A cheap rent with high extras can cost more, so `calculateMonthlyTotal` is used, the same function as on the card.
