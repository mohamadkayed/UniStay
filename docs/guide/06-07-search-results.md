# 6.7 Screen 06 — Search results

**URL:** `/search?university=…&city=…&minRent=…&maxRent=…&roomType=…&gender=…&amenities=…&sort=…&page=…` · **Layout:** `MainLayout` · **Who:** everyone

The list of dorms with filters (left sidebar on desktop, full-screen panel on phones), sorting, pagination and the save heart. **All filters live in the URL**, so refreshing the page or sharing the link keeps them, and the landing page search simply opens this URL.

## Files used

| File | Job |
|---|---|
| `pages/dorms/SearchDorms.jsx` | Reads filters from the URL, loads results, handles apply / clear / sort / page, page layout. |
| `pages/dorms/searchFilters.js` | `readFilters` (URL → object) and `toSearchParams` (object → URL). |
| `pages/dorms/SearchResults.jsx` | The results area: loader, error + retry, empty state, grid, pagination. |
| `components/common/Filters.jsx` | The filters form with a "draft" until Apply. |
| `components/common/DormCard.jsx` | One dorm (Section 6.1). |
| `components/ui/Pagination.jsx` | Previous / numbers / Next (Chapter 5). |
| `hooks/useFetch.js`, `hooks/useSavedDorms.js` | Loading and saving. |
| `services/dormService.js`, `services/universityService.js` | `getDorms(filters)`, `getUniversities()`. |

## Main user action: applying filters

The user ticks "Girls only" and "Wi-Fi" in the sidebar and clicks **Apply**.

1. **`Filters.jsx` → `handleChange`** (line 14) updates `draft.gender = 'girls'`; **`handleAmenityChange('wifi')`** (line 18) adds `'wifi'` to `draft.amenities`. The results do **not** change yet.
2. Click **Apply** → **`Filters.jsx` → `handleSubmit`** (line 25): checks min ≤ max rent, then calls `onApply(draft)`.
3. `onApply` is **`SearchDorms.jsx` → `handleApplyFilters`** (line 30): keeps the current sort, goes back to page 1, and calls **`searchFilters.js` → `toSearchParams`** to turn the object into URL values (empty ones removed).
4. `setSearchParams(...)` changes the URL to `/search?gender=girls&amenities=wifi`.
5. The URL changed → `SearchDorms` re-renders → line 19 **`readFilters(searchParams)`** builds the new `filters` object.
6. Line 25: the dependency `searchParams.toString()` changed → **`useFetch`** runs again → **`dormService.getDorms({ ...filters, limit: 9 })`**.
7. `getDorms` cleans the filters and calls **`api.get('/dorms', { params })`** (or the mock search) → `{ dorms, total, page, pages }`.
8. While waiting, `isLoading` is true: the old cards stay visible but faded (`SearchResults` line 42).
9. The answer arrives → `result` updates → the heading reads "4 dorms found" and the grid shows the new cards.

The same URL path is used by sorting (`handleSortChange`), paging (`handlePageChange`), clearing (`handleClearFilters`) and the landing page's hero search.

## Important code

### searchFilters.js — URL ↔ filters

<div class="code-path">src/pages/dorms/searchFilters.js · 33 lines</div>

```jsx start=1
// The search filters live in the URL (/search?university=uni-1&maxRent=400&page=2),
// so refreshing the page or sharing the link keeps them.

// URL → filters object used by the page and the Filters form
export function readFilters(searchParams) {
  const amenities = searchParams.get('amenities')
  return {
    university: searchParams.get('university') || '',
    city: searchParams.get('city') || '',
    minRent: searchParams.get('minRent') || '',
    maxRent: searchParams.get('maxRent') || '',
    roomType: searchParams.get('roomType') || '',
    gender: searchParams.get('gender') || '',
    amenities: amenities ? amenities.split(',') : [],
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  }
}

// filters object → URL params. Empty filters are left out to keep the URL short.
export function toSearchParams(filters) {
  const params = {}
  Object.entries(filters).forEach(([key, value]) => {
    if (Array.isArray(value)) {
      if (value.length > 0) params[key] = value.join(',')
    } else if (value !== '' && value !== null && value !== undefined) {
      params[key] = String(value)
    }
  })
  if (params.sort === 'newest') delete params.sort
  if (params.page === '1') delete params.page
  return params
}
```

- Line 5: `searchParams` is the object from `useSearchParams()`. `.get('city')` returns the text, or `null` if missing.
- Lines 8–13: `|| ''` turns `null` into an empty string so every form field always has a string value (controlled inputs must never be `null`).
- Line 14: `'wifi,ac'` → `['wifi', 'ac']`.
- Line 15: default sort is `'newest'`; line 16: default page is 1 (`Number(null)` is 0, so `|| 1` gives 1).
- Lines 21–33: the opposite direction. Empty values are left out, arrays are joined with commas, and the defaults (`newest`, page `1`) are removed so the URL stays short.

### SearchDorms.jsx — the page

<div class="code-path">src/pages/dorms/SearchDorms.jsx · lines 14–53</div>

```jsx start=14
const RESULTS_PER_PAGE = 9

function SearchDorms() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [isFiltersOpen, setIsFiltersOpen] = useState(false)
  const filters = readFilters(searchParams)

  const { data: universities } = useFetch(getUniversities, [])
  // Runs again every time the URL (filters, sort or page) changes
  const { data: result, isLoading, error, refetch } = useFetch(
    () => getDorms({ ...filters, limit: RESULTS_PER_PAGE }),
    [searchParams.toString()],
  )

  const selectedUniversity = (universities || []).find((item) => item._id === filters.university)

  const handleApplyFilters = (newFilters) => {
    // New filters → back to page 1, keep the chosen sort
    setSearchParams(toSearchParams({ ...newFilters, sort: filters.sort, page: 1 }))
    setIsFiltersOpen(false)
  }

  // Removes every filter but keeps the chosen sort
  const handleClearFilters = () => {
    setSearchParams(toSearchParams({ sort: filters.sort }))
    setIsFiltersOpen(false)
  }

  const handleSortChange = (event) => {
    setSearchParams(toSearchParams({ ...filters, sort: event.target.value, page: 1 }))
  }

  const handlePageChange = (page) => {
    setSearchParams(toSearchParams({ ...filters, page }))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // The filter part of the URL (without sort and page). Used as a key so the Filters form
  // starts again from the URL whenever the filters change from outside (Clear, landing page search…).
  const filtersKey = JSON.stringify({ ...filters, sort: '', page: '' })
```

- Line 14: 9 results per page fit a 3 × 3 grid.
- Line 17: `useSearchParams` returns the current URL values **and** a function to change them (like `useState`, but stored in the URL).
- Line 18: `isFiltersOpen` controls the mobile full-screen panel.
- Line 19: `filters` is recalculated from the URL on every render; it is **not** state. The URL is the single source of truth.
- Line 21: the universities for the filter and for "near AUB".
- Lines 23–26: load the results. The dependency is the URL text, so any URL change reloads.
- Line 28: the selected university object (for its `shortName`).
- Lines 30–49: four handlers, all of them only **change the URL**:
  - apply → new filters, page 1;
  - clear → nothing but the sort;
  - sort → same filters, new sort, page 1;
  - page → same filters, new page, then `window.scrollTo` back to the top (smoothly).
- Line 53: `filtersKey` is a text made from the filters (without sort and page).

<div class="code-path">src/pages/dorms/SearchDorms.jsx · lines 55–102</div>

```jsx start=55
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
            {result ? `${result.total} ${result.total === 1 ? 'dorm' : 'dorms'} found` : 'Searching dorms...'}
            {selectedUniversity && <span className="text-neutral-500"> near {selectedUniversity.shortName}</span>}
          </h1>
          <p className="mt-1 text-sm text-neutral-500">The all-in price adds generator, electricity, water and internet to the rent.</p>
        </div>

        <div className="flex items-end gap-3">
          <Button variant="secondary" onClick={() => setIsFiltersOpen(true)} className="lg:hidden">
            <SlidersHorizontal size={16} aria-hidden="true" />
            Filters
          </Button>
          <Select id="sort" label="Sort by" placeholder="" options={SORT_OPTIONS}
            value={filters.sort} onChange={handleSortChange} className="w-48" />
        </div>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[280px_1fr]">
        {/* Desktop: sticky sidebar. Mobile: full-screen panel opened by the Filters button. */}
        <aside
          className={`${isFiltersOpen ? 'fixed inset-0 z-50 overflow-y-auto bg-white p-5' : 'hidden'} lg:sticky lg:top-24 lg:block lg:self-start lg:rounded-xl lg:border lg:border-neutral-200 lg:bg-white lg:p-5`}
        >
          <Filters
            key={filtersKey}
            filters={filters}
            universities={universities}
            onApply={handleApplyFilters}
            onClear={handleClearFilters}
            onClose={() => setIsFiltersOpen(false)}
          />
        </aside>

        <SearchResults
          result={result}
          isLoading={isLoading}
          error={error}
          onRetry={refetch}
          onClearFilters={handleClearFilters}
          onPageChange={handlePageChange}
          universityName={selectedUniversity?.shortName}
        />
      </div>
    </div>
  )
```

- Lines 59–62: the heading: "4 dorms found" (or "1 dorm found"), plus " near AUB" when a university is chosen.
- Line 67: the **Filters** button only exists below the `lg` breakpoint (`lg:hidden`).
- Line 71: the sort `Select` with `placeholder=""` (no empty option; there is always a sort).
- Line 79: one `<aside>` that is a full-screen overlay on phones when open (`fixed inset-0 z-50`), hidden when closed, and a sticky sidebar from `lg` (`lg:sticky lg:block`).
- Line 82: **`key={filtersKey}`**. When the key of a component changes, React throws the old one away and creates a new one. `Filters` keeps a draft copy of the filters in its own state; when the filters change from **outside** (Clear button, landing search, Back button), the new key makes `Filters` start again from the URL values.
- Lines 91–99: everything the results area needs is passed down as props.

### Filters.jsx — the draft form

<div class="code-path">src/components/common/Filters.jsx · lines 1–33</div>

```jsx start=1
import { useState } from 'react'
import { X } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { AMENITIES, CITIES, GENDER_POLICIES, ROOM_TYPES } from '../../utils/constants'

// Search filters. Changes stay in a "draft" until the user presses Apply.
// filters: the filters now in the URL. onClose: only given on mobile (closes the full-screen panel).
function Filters({ filters, universities, onApply, onClear, onClose }) {
  const [draft, setDraft] = useState(filters)
  const [rentError, setRentError] = useState('')

  const handleChange = (event) => {
    setDraft({ ...draft, [event.target.name]: event.target.value })
  }

  const handleAmenityChange = (amenity) => {
    const amenities = draft.amenities.includes(amenity)
      ? draft.amenities.filter((item) => item !== amenity)
      : [...draft.amenities, amenity]
    setDraft({ ...draft, amenities })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    if (draft.minRent && draft.maxRent && Number(draft.minRent) > Number(draft.maxRent)) {
      setRentError('Min rent must be lower than max rent')
      return
    }
    setRentError('')
    onApply(draft)
  }
```

- Line 11: `draft` starts as a copy of the current filters. Changes stay here until **Apply** (so the results don't reload on every click).
- Lines 14–16: one handler for every select and input, thanks to their `name` attributes.
- Lines 18–23: toggle one amenity: if it is in the list, `filter` it out; otherwise add it with the spread `[...list, amenity]`.
- Lines 27–30: a min rent higher than the max rent shows an error and stops.

<div class="code-path">src/components/common/Filters.jsx · lines 46–84</div>

```jsx start=46
      <Select id="university" name="university" label="University" placeholder="Any university"
        options={(universities || []).map((item) => ({ value: item._id, label: item.name }))}
        value={draft.university} onChange={handleChange} />
      <Select id="city" name="city" label="City" placeholder="Any city" options={CITIES}
        value={draft.city} onChange={handleChange} />

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-neutral-900">Monthly rent ($)</legend>
        <div className="grid grid-cols-2 gap-3">
          <Input id="minRent" name="minRent" label="Min" type="number" min="0" placeholder="150"
            value={draft.minRent} onChange={handleChange} />
          <Input id="maxRent" name="maxRent" label="Max" type="number" min="0" placeholder="600"
            value={draft.maxRent} onChange={handleChange} />
        </div>
        {rentError && <p className="mt-1.5 text-sm text-red-600">{rentError}</p>}
      </fieldset>

      <Select id="roomType" name="roomType" label="Room type" placeholder="Any room type" options={ROOM_TYPES}
        value={draft.roomType} onChange={handleChange} />
      <Select id="gender" name="gender" label="Gender" placeholder="Any" options={GENDER_POLICIES}
        value={draft.gender} onChange={handleChange} />

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-neutral-900">Amenities</legend>
        <div className="grid grid-cols-2 gap-2">
          {AMENITIES.map((amenity) => (
            <label key={amenity.value} className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
              <input type="checkbox" checked={draft.amenities.includes(amenity.value)}
                onChange={() => handleAmenityChange(amenity.value)} className="h-4 w-4 accent-black" />
              {amenity.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">Apply</Button>
        <Button variant="secondary" onClick={onClear} className="flex-1">Clear</Button>
      </div>
```

- Line 47: universities may still be loading (`null`) → `|| []`.
- Line 49: `CITIES` is a list of strings; `ROOM_TYPES` and `GENDER_POLICIES` are `{ value, label }` lists. `Select` accepts both.
- Lines 52–61: the two rent inputs are grouped in a `fieldset` with one legend ("Monthly rent ($)").
- Lines 71–77: one checkbox per amenity; `checked` is true when the draft contains it.
- Line 83: **Clear** is a normal button (`type="button"` by default in our `Button`), so it does not submit the form.

### SearchResults.jsx — the four states

<div class="code-path">src/pages/dorms/SearchResults.jsx · 60 lines</div>

```jsx start=1
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import Pagination from '../../components/ui/Pagination'
import DormCard from '../../components/common/DormCard'
import useSavedDorms from '../../hooks/useSavedDorms'

// The results area: loading, error, empty or the grid of dorms + pagination
function SearchResults({ result, isLoading, error, onRetry, onClearFilters, onPageChange, universityName }) {
  const { canSave, isSaved, toggleSave, saveError } = useSavedDorms()

  if (error) {
    return (
      <Alert type="error">
        <p>{error}</p>
        <Button variant="secondary" onClick={onRetry} className="mt-3">
          <RotateCw size={16} aria-hidden="true" />
          Try again
        </Button>
      </Alert>
    )
  }

  // First load: nothing to show yet
  if (!result) return <div className="py-32"><Loader size={36} label="Loading dorms" /></div>

  if (result.total === 0 && !isLoading) {
    return (
      <EmptyState title="No dorms match your filters" message="Try a higher budget, another city or fewer amenities.">
        <Button variant="secondary" onClick={onClearFilters}>Clear filters</Button>
      </EmptyState>
    )
  }

  return (
    <div className="space-y-8">
      {saveError && <Alert type="error">{saveError}</Alert>}

      {/* While new results load, the old ones stay visible but faded */}
      <div className={`grid gap-6 sm:grid-cols-2 xl:grid-cols-3 ${isLoading ? 'opacity-50' : ''}`} aria-busy={isLoading}>
        {result.dorms.map((dorm) => (
          <DormCard
            key={dorm._id}
            dorm={dorm}
            universityName={universityName}
            showSaveButton={canSave}
            isSaved={isSaved(dorm._id)}
            onToggleSave={toggleSave}
          />
        ))}
      </div>

      <Pagination currentPage={result.page} totalPages={result.pages} onPageChange={onPageChange} />
    </div>
  )
}

export default SearchResults
```

- Line 12: the save hearts (`useSavedDorms`).
- Lines 14–24: **error** → Alert + "Try again" (`onRetry` is `refetch` from `useFetch`).
- Line 27: **first load** (no result yet) → big spinner.
- Lines 29–35: **empty** → "No dorms match your filters" + "Clear filters".
- Lines 37–57: **results** → the grid and the pagination. `xl:grid-cols-3` → 1 column on phones, 2 on tablets, 3 on wide screens.
- Line 42: while a **new** search loads, the old cards are faded (`opacity-50`) instead of disappearing. `aria-busy` tells screen readers the area is updating.

## States handled

| State | Code | What the user sees |
|---|---|---|
| First load | `!result` | Big spinner. |
| Reloading | `isLoading` with old result | Old cards faded. |
| Error | `error` | Red Alert + "Try again". |
| Empty | `result.total === 0` | "No dorms match your filters" + "Clear filters". |
| Results | `result.dorms` | Grid + pagination; distance when a university is chosen. |
| Min > max rent | `rentError` in `Filters` | Error under the rent fields, nothing applied. |
| Save while logged out | `useSavedDorms.toggleSave` | Sent to `/login`. |
| Save fails | `saveError` | Red Alert above the grid. |
