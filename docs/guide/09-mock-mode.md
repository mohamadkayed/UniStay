# 9. Mock mode

The backend is not built yet. To develop and demo the search, details and notifications screens anyway, the services can answer with **fake data** instead of calling the server. This is **mock mode**.

## Switching it on and off

<div class="code-path">.env · 3 lines</div>

```ini start=1
VITE_API_URL=http://localhost:5000/api
# true = services return fake data from src/utils/mockData.js (no backend needed)
VITE_USE_MOCK=true
```

- `VITE_USE_MOCK=true` → the dorm, university, request, saved and notification services use `src/utils/mockData.js`.
- `VITE_USE_MOCK=false` (or the line removed) → every service calls the real backend at `VITE_API_URL`.
- After changing `.env`, **restart** `npm run dev` (Vite reads `.env` only when it starts).

What is **not** mocked: everything in `authService.js` (register, verify, login, forgot/reset password). Logging in always needs the real backend.

## How it works

```text
 page ──▶ dormService.getDorms(filters)
              │
              ├─ USE_MOCK === true ─▶ searchMockDorms(params) ─▶ mockResponse(result)
              │                                                  (Promise, 400 ms, deep copy)
              │
              └─ USE_MOCK === false ─▶ api.get('/dorms', { params }) ─▶ backend
```

The decision is taken **inside each service function**, so pages never know where the data comes from (rule from `CLAUDE.md`). When the backend is ready, mock mode can be deleted without touching a single page.

### The helpers

<div class="code-path">src/services/mockApi.js · 20 lines</div>

```jsx start=1
// Helpers for mock mode (VITE_USE_MOCK=true). Delete this file with mock mode when the backend is ready.

export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'

const MOCK_DELAY_MS = 400

// Pretend to be a server: answer after a short delay.
// structuredClone gives the page a copy, so a page can never change the mock data by accident.
export function mockResponse(data) {
  return new Promise((resolve) => {
    setTimeout(() => resolve(structuredClone(data)), MOCK_DELAY_MS)
  })
}

// Pretend the server answered with an error, in the same shape axios uses (error.response.data.message)
export function mockError(status, message) {
  return new Promise((resolve, reject) => {
    setTimeout(() => reject({ response: { status, data: { message } } }), MOCK_DELAY_MS)
  })
}
```

- `mockResponse` waits 400 ms (so loaders can be seen and tested) and returns a **deep copy** (`structuredClone`): a page that edits what it receives can never damage the fake data.
- `mockError` rejects with the same shape as an axios error, so `getErrorMessage`, `useFetch` (`errorStatus`) and every `catch` work the same.

### The fake data

<div class="code-path">src/utils/mockData.js · lines 1–43</div>

```jsx start=1
// Fake data used when VITE_USE_MOCK=true (until the backend exists). Delete with mock mode.
// Field names follow the ERD "listings" and "notifications" collections.
import { calculateMonthlyTotal } from './calculateCost'
import heroLivingRoom from '../assets/images/storyboard/hero-living-room.jpg'
import roomSingleCurtain from '../assets/images/storyboard/room-single-curtain.jpg'
import roomSingleKitchen from '../assets/images/storyboard/room-single-kitchen.jpg'
import roomSingleMain from '../assets/images/storyboard/room-single-main.jpg'
import roomSingleWindow from '../assets/images/storyboard/room-single-window.jpg'
import sharedLoft from '../assets/images/storyboard/shared-loft.jpg'
import studioHamra from '../assets/images/storyboard/studio-hamra.jpg'

export const mockUniversities = [
  { _id: 'uni-1', name: 'American University of Beirut', shortName: 'AUB', city: 'Beirut', lat: 33.9008, lng: 35.4806 },
  { _id: 'uni-2', name: 'Lebanese American University – Byblos', shortName: 'LAU', city: 'Jbeil', lat: 34.115, lng: 35.674 },
  { _id: 'uni-3', name: 'Beirut Arab University – Tripoli', shortName: 'BAU', city: 'Tripoli', lat: 34.428, lng: 35.835 },
  { _id: 'uni-4', name: 'Lebanese International University – Saida', shortName: 'LIU', city: 'Saida', lat: 33.553, lng: 35.372 },
]

const owners = {
  rana: { _id: 'owner-1', fullName: 'Rana Haddad', phone: '71234567', isVerified: true, createdAt: '2024-03-12T10:00:00Z' },
  karim: { _id: 'owner-2', fullName: 'Karim Saleh', phone: '03456789', isVerified: true, createdAt: '2023-09-01T10:00:00Z' },
  maya: { _id: 'owner-3', fullName: 'Maya Khoury', phone: '76543210', isVerified: false, createdAt: '2026-06-20T10:00:00Z' },
}

// The 7 room photos from the storyboard. Each dorm gets 3 of them, starting at a different one.
const roomPhotos = [studioHamra, roomSingleMain, sharedLoft, roomSingleWindow, heroLivingRoom, roomSingleKitchen, roomSingleCurtain]

function makePhotos(startIndex) {
  return [0, 1, 2].map((step) => ({ url: roomPhotos[(startIndex + step) % roomPhotos.length] }))
}

function makeExtraCosts(generator, electricity, water, internet) {
  return [
    { name: 'Generator', amount: generator },
    { name: 'Electricity', amount: electricity },
    { name: 'Water', amount: water },
    { name: 'Internet', amount: internet },
  ]
}

const commonRules = ['No smoking inside', 'Quiet hours after 11 PM']

const dormList = [
```

- Lines 4–10: the seven storyboard room photos are imported as files; Vite turns them into URLs.
- Lines 12–17: four universities, one per city, with GPS coordinates for the distance.
- Lines 19–23: three owners (one not verified) with a `createdAt` for "Member since".
- Lines 26–30: `makePhotos(index)` gives each dorm three different photos, starting one further each time. `%` (remainder) wraps around the list of 7.
- Lines 32–39: `makeExtraCosts` builds the ERD shape `[{ name, amount }]` in one call.

<div class="code-path">src/utils/mockData.js · lines 44–48</div>

```jsx start=44
  { _id: '1', title: 'Sunny Hamra Studio', university: 'uni-1', roomType: 'single', genderPolicy: 'mixed', propertyType: 'studio',
    location: { address: 'Hamra Main Street, Hamra', city: 'Beirut', lat: 33.8965, lng: 35.4818 },
    rent: 520, deposit: 520, capacity: 1, minLeaseMonths: 6, extraCosts: makeExtraCosts(60, 25, 10, 20),
    amenities: ['wifi', 'generator', 'ac', 'furnished', 'kitchen'], rules: commonRules, owner: owners.rana,
    lastConfirmedAt: '2026-10-28T09:00:00Z', availability: 'available', status: 'approved', ratingAvg: 4.9, viewsCount: 312 },
```

Each of the 12 dorms has the ERD listing fields: `title`, `university`, `roomType`, `genderPolicy`, `propertyType`, `location { address, city, lat, lng }`, `rent`, `deposit`, `capacity`, `minLeaseMonths`, `extraCosts`, `amenities`, `rules`, `owner`, `lastConfirmedAt`, `availability`, `status`, `ratingAvg`, `viewsCount`. Two dorms have an old `lastConfirmedAt` (to show the "stale" warning) and one is `full`.

<div class="code-path">src/utils/mockData.js · lines 106–116</div>

```jsx start=106
// Add the parts that are the same for every dorm: description, photos and the true monthly cost
export const mockDorms = dormList.map((dorm, index) => ({
  ...dorm,
  description: `${dorm.title} is a ${dorm.roomType} room close to campus, with all monthly costs listed upfront.`,
  photos: makePhotos(index),
  totalMonthlyCost: calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts }),
}))

// Dorm ids the logged-in student has saved (changed by toggleSaveDorm in mock mode)
export const mockSavedDormIds = ['2', '7']

```

- Lines 107–112: the fields that are the same idea for every dorm are added once with `map`: a description, the photos and `totalMonthlyCost` (calculated with `calculateMonthlyTotal`, the ERD's derived field).
- Line 115: the ids of the dorms the student saved. `toggleSaveDorm` changes this array.
- Line 117 onward: six notifications (three unread).

Because the arrays are changed in memory (`push`, `splice`, `isRead = true`), saves and read marks are kept while you click around, but they **reset when the page is reloaded**.

### The fake search

<div class="code-path">src/services/dormService.js · lines 7–47</div>

```jsx start=7
const DEFAULT_LIMIT = 6

// Does the same job as the backend search, on the mock array: filter → sort → cut one page
function searchMockDorms(filters) {
  const amenities = filters.amenities ? filters.amenities.split(',') : []
  const university = mockUniversities.find((item) => item._id === filters.university)

  let dorms = mockDorms
    .filter((dorm) => dorm.status === 'approved')
    .filter((dorm) => !filters.university || dorm.university === filters.university)
    .filter((dorm) => !filters.city || dorm.location.city === filters.city)
    .filter((dorm) => !filters.minRent || dorm.rent >= Number(filters.minRent))
    .filter((dorm) => !filters.maxRent || dorm.rent <= Number(filters.maxRent))
    .filter((dorm) => !filters.roomType || dorm.roomType === filters.roomType)
    .filter((dorm) => !filters.gender || dorm.genderPolicy === filters.gender)
    .filter((dorm) => amenities.every((amenity) => dorm.amenities.includes(amenity)))

  // With a university chosen, every dorm gets its distance to that campus
  if (university) {
    dorms = dorms.map((dorm) => ({ ...dorm, distanceKm: getDistanceKm(university, dorm.location) }))
  }

  // sort() changes the array it is called on, so sort a copy
  dorms = [...dorms].sort((first, second) => {
    if (filters.sort === 'price_asc') return first.rent - second.rent
    if (filters.sort === 'price_desc') return second.rent - first.rent
    if (filters.sort === 'distance' && university) return first.distanceKm - second.distanceKm
    return new Date(second.lastConfirmedAt) - new Date(first.lastConfirmedAt)
  })

  const page = Number(filters.page) || 1
  const limit = Number(filters.limit) || DEFAULT_LIMIT
  const start = (page - 1) * limit

  return {
    dorms: dorms.slice(start, start + limit),
    total: dorms.length,
    page,
    pages: Math.max(1, Math.ceil(dorms.length / limit)),
  }
}
```

This function does what the backend will do, with plain array methods:

1. **Filter** (lines 14–22): one `.filter` per filter. Each line says "keep the dorm if this filter is empty **or** the dorm matches it". `!filters.city ||` means "if no city was chosen, keep everything".
   - Line 15: only approved listings are public.
   - Line 22: `every` → the dorm must have **all** the chosen amenities.
2. **Distance** (lines 25–27): with a university chosen, each dorm gets `distanceKm` from `getDistanceKm`.
3. **Sort** (lines 30–35): `sort` takes a compare function: a negative result puts `first` before `second`. Prices ascending is `first.rent - second.rent`. The default (newest) compares the `lastConfirmedAt` dates. `[...dorms]` sorts a copy.
4. **Paginate** (lines 37–46): page 2 with 9 per page starts at index 9; `slice(start, start + limit)` cuts the page; `pages` is the total divided by the limit, rounded up, at least 1.

The returned object has exactly the shape of the real API: `{ dorms, total, page, pages }`.

## Moving to the real backend — checklist

1. Build the backend routes from the contract in `CLAUDE.md` (same URLs, same body and answer shapes).
2. Make the backend send the dorm fields with the same names the pages use (`location`, `genderPolicy`, `extraCosts` as `[{ name, amount }]`, `owner { fullName, isVerified, createdAt }`). If you choose the flat names from `CLAUDE.md` instead, update `DormCard`, `DormHeader`, `DormCostBox`, `DormLocation` and `dormService`.
3. Set `VITE_USE_MOCK=false` in `.env` and restart `npm run dev`.
4. Test every screen against the real server (log in for real; the student session no longer needs to be faked).
5. When everything works, delete `services/mockApi.js`, `utils/mockData.js`, the `if (USE_MOCK)` blocks in the five services and `VITE_USE_MOCK` from `.env` / `.env.example`.
