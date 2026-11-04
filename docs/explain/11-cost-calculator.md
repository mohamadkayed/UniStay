# Screen 11: True Cost Calculator

## File map

| File | Job |
|---|---|
| `pages/calculator/CostCalculator.jsx` | The page: reads `?dormId=`, loads the dorms, dorm select, Reset. |
| `pages/calculator/CostWorkspace.jsx` | Holds the form state and calculates the lines and totals. |
| `pages/calculator/CostInputs.jsx` | All the inputs and the transport helper. |
| `pages/calculator/CostBreakdown.jsx` | Totals, deposit, percent bars. |
| `utils/calculateCost.js` | All the math. |
| `utils/constants.js` | `COST_FIELDS` (the lines) and `TRANSPORT_MODES` (fares). |
| `utils/formatPrice.js` | 1200 → "$1,200". |
| `services/dormService.js` | `getDorms`, `getDorm`. |
| `hooks/useFetch.js` | Loads the dorm list and the chosen dorm. |

## Flow: starting from a dorm

1. The student picks a dorm → **`CostCalculator.jsx` → `handleDormChange`** → `setSearchParams({ dormId })`, so the URL becomes `/calculator?dormId=2`.
2. `useFetch` sees a new `dormId` → **`dormService.getDorm('2')`**. A loader shows while waiting.
3. The dorm arrives → `CostWorkspace` is created with a new `key` and `dorm={dorm}`.
4. **`CostWorkspace.jsx` → `makeForm(dorm)`** fills `form` with the rent, extra costs and deposit.
5. On every render, **`addCostShares`** adds each line's percent and **`calculateCostTotals`** adds the totals.
6. **`CostBreakdown.jsx`** shows them. When the student types, `setForm` re-renders the workspace, so everything is recalculated.

## Key code explained

### `calculateCost.js`: reading what the student typed

```js
export function toAmount(value) {
  return Math.max(0, Number(value) || 0)
}
```

`Number('')` is 0 and `Number('abc')` is `NaN`, so `|| 0` handles both. `Math.max(0, ...)` turns a negative number into 0.

### `calculateCost.js`: transport estimate

```js
export const ONE_WAY_TRIPS_PER_MONTH = 40

export function calculateTransportCost(mode, km) {
  const costPerTrip = mode.farePerTrip + mode.costPerKm * km
  return Math.round(costPerTrip * ONE_WAY_TRIPS_PER_MONTH)
}
```

40 trips = 5 days × 2 ways × 4 weeks, the same default as the Commute screen. A service taxi has a fixed fare (1.5 × 40 = $60). An own car costs per km (0.1 × 10 km × 40 = $40).

### `calculateCost.js`: the bars

```js
percent: total === 0 ? 0 : Math.round((line.amount / total) * 100),
```

The check avoids dividing by 0 when every field is empty.

### `CostBreakdown.jsx`: a bar without a chart library

```jsx
<div className="mt-1 h-2 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
  <div className="h-full rounded-full bg-black" style={{ width: `${line.percent}%` }} />
</div>
```

The grey div is the track; the black div inside is as wide as the percent. Tailwind can't know a value calculated while the app runs, so this one width uses `style`. `aria-hidden` hides the bar from screen readers because the text next to it already says the percent.

### `CostCalculator.jsx`: restarting the form with `key`

```jsx
<CostWorkspace key={`${dormId}-${resetCount}`} dorm={dorm} />
```

`useState` uses its starting value only the first time. When the `key` changes, React throws the old component away and creates a new one, so `makeForm` runs again. That is how choosing another dorm or pressing Reset refills the form. `resetCount` is needed because Reset with no dorm doesn't change `dormId`.

### `CostWorkspace.jsx`: lazy starting value

```js
const [form, setForm] = useState(() => makeForm(dorm))
```

Passing a function means React calls `makeForm` only on the first render.

### `CostWorkspace.jsx`: dorm extra costs to fields

```js
extraCosts.forEach((cost) => {
  if (NAMED_EXTRA_COSTS[cost.name]) form[NAMED_EXTRA_COSTS[cost.name]] = String(cost.amount)
})
```

The ERD stores extra costs as a list of `{ name, amount }`, but the form has one field each. Costs with another name are added to "Other", so the total stays complete.

### `CostInputs.jsx`: the transport helper

```js
const helper = { transportMode: form.transportMode, distanceKm: form.distanceKm, ...changes }
const mode = TRANSPORT_MODES.find((item) => item.value === helper.transportMode)
onChange(mode ? { ...helper, transport: String(calculateTransportCost(mode, toAmount(helper.distanceKm))) } : helper)
```

We merge the newest change first, because `form` still has the old value during this click. Then the Transport field is filled from the estimate. The student can still type over it.

## React concepts used

- **Lifting state up**: `form` lives in `CostWorkspace`, because both `CostInputs` and `CostBreakdown` need it.
- **Derived values**: lines and totals are calculated on each render and are not state, so they can't go out of sync.
- **Controlled inputs**: `value={form[field.name]}` with `onChange`.
- **`key` to reset state**: see above.
- **Lazy `useState`**: `useState(() => makeForm(dorm))`.
- **`useSearchParams`**: the chosen dorm lives in the URL.
- **`useFetch`**: two independent requests.
- **`.map` and `key`**: inputs and breakdown lines both come from `COST_FIELDS`.
- **Fragment**: `CostWorkspace` returns the grid and the sticky bar.
- **Inline style**: only for the bar width, which is a calculated value.

## 5 questions my doctor might ask

1. **Why is the math in `calculateCost.js` and not in the components?**
   So there is one definition of the true cost. The dorm card, cost box and calculator can never disagree, and a plain function is easy to test.

2. **Why are totals not stored in state?**
   They can be calculated from `form`. Storing them would mean keeping two things in sync, which causes bugs.

3. **How accurate is the transport estimate?**
   It's a rough estimate: fixed fares and fuel per km from `constants.js`, for 40 trips a month. The page says so, and the student can type the real number. Real routing is out of scope.

4. **What happens if the backend is down?**
   The calculator still works, because it doesn't need the server. A note says the dorm list could not be loaded, and the student types the costs by hand.

5. **Why use `?dormId=` in the URL?**
   A link can open the calculator for one dorm, and refreshing keeps the choice. The URL is the single place that says which dorm is chosen.
