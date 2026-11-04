# 6.1 Screen 01 — Landing page

**URL:** `/` · **Layout:** `MainLayout` (navbar + footer) · **Who:** everyone

The first page a visitor sees. It explains UniStay, lets the visitor search immediately, shows three dorms, explains the three steps and invites owners to list their dorm.

## Files used

| File | Job |
|---|---|
| `pages/landing/Landing.jsx` | Only puts the four sections in order. |
| `pages/landing/HeroSection.jsx` | Headline, tagline, the search form (university + max rent), trust points, hero photo. |
| `pages/landing/FeaturedDorms.jsx` | Loads 3 dorms with `getDorms` and shows them with `DormCard`. |
| `pages/landing/HowItWorks.jsx` | The three steps: search, compare true costs, contact the owner. |
| `pages/landing/OwnerCta.jsx` | Black box "Own a dorm? List it for free" → `/register?role=owner`. |
| `components/common/DormCard.jsx` | One dorm card (also used on the search page). |
| `hooks/useFetch.js`, `hooks/useSavedDorms.js` | Loading data and the save heart. |
| `services/universityService.js`, `services/dormService.js` | The data for the university list and the featured dorms. |

## Main user action: searching from the hero

The visitor chooses "American University of Beirut", types 400 in "Max rent" and clicks **Search**.

1. **`HeroSection.jsx` → `Select onChange`** (line 65): `setUniversity('uni-1')` saves the chosen university id in state.
2. **`HeroSection.jsx` → `Input onChange`** (line 74): `setMaxRent('400')` saves the typed text.
3. **`HeroSection.jsx` → `handleSubmit`** (line 20): the form's `onSubmit` runs.
4. Line 21: `event.preventDefault()` stops the browser from reloading the page (the default behaviour of a form).
5. Lines 23–27: if a max rent was typed and it is 0 or negative, show "Rent must be more than 0" under the field and stop.
6. Lines 30–32: `URLSearchParams` builds `university=uni-1&maxRent=400`, only with the fields that were filled.
7. Line 33: `navigate('/search?university=uni-1&maxRent=400')` changes the URL without reloading.
8. **`AppRoutes.jsx`** matches `/search` and shows **`SearchDorms`** inside `MainLayout`.
9. **`SearchDorms.jsx` → `readFilters(searchParams)`** reads the same values back from the URL and loads the results (Section 6.7).

Because the filters travel in the URL, the hero never needs to share state with the search page.

## Important code

### Landing.jsx

<div class="code-path">src/pages/landing/Landing.jsx · 17 lines</div>

```jsx start=1
import HeroSection from './HeroSection'
import FeaturedDorms from './FeaturedDorms'
import HowItWorks from './HowItWorks'
import OwnerCta from './OwnerCta'

function Landing() {
  return (
    <div className="bg-neutral-50">
      <HeroSection />
      <FeaturedDorms />
      <HowItWorks />
      <OwnerCta />
    </div>
  )
}

export default Landing
```

`Landing` only arranges the sections. Each section is its own small file (rule: files under ~150 lines, one component per file).

### HeroSection.jsx

<div class="code-path">src/pages/landing/HeroSection.jsx · 104 lines</div>

```jsx start=1
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Check } from 'lucide-react'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Select from '../../components/ui/Select'
import useFetch from '../../hooks/useFetch'
import { getUniversities } from '../../services/universityService'
import heroImage from '../../assets/images/storyboard/hero-living-room.jpg'

const trustPoints = ['Verified listings', 'Transparent costs', 'Student reviews']

function HeroSection() {
  const navigate = useNavigate()
  const [university, setUniversity] = useState('')
  const [maxRent, setMaxRent] = useState('')
  const [rentError, setRentError] = useState('')
  const { data: universities } = useFetch(getUniversities, [])

  const handleSubmit = (event) => {
    event.preventDefault()

    if (maxRent !== '' && Number(maxRent) <= 0) {
      setRentError('Rent must be more than 0')
      return
    }
    setRentError('')

    // Only put the filled fields in the URL
    const params = new URLSearchParams()
    if (university) params.set('university', university)
    if (maxRent) params.set('maxRent', maxRent)
    navigate(`/search?${params.toString()}`)
  }

  return (
    <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 pb-16 pt-12 sm:px-6 sm:pt-20 lg:grid-cols-[1.2fr_1fr]">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white px-4 py-1.5 text-sm font-medium text-neutral-600">
          <span className="h-2 w-2 rounded-full bg-neutral-300" />
          Smart student housing for Lebanon
        </span>
  
        <h1 className="mt-6 max-w-3xl text-4xl font-extrabold leading-tight tracking-tight sm:text-6xl">
          Find your place.
          <br />
          <span className="text-neutral-500">Feel at home.</span>
        </h1>
  
        <p className="mt-5 max-w-xl text-base leading-relaxed text-neutral-600 sm:text-lg">
          Verified student homes near your university, with every monthly cost shown upfront. No surprises.
        </p>
  
        <form
          onSubmit={handleSubmit}
          noValidate
          className="mt-8 grid max-w-3xl gap-4 rounded-xl border border-neutral-200 bg-white p-4 shadow-sm sm:grid-cols-[1.4fr_1fr_auto] sm:items-start"
        >
          <Select
            id="university"
            label="University"
            placeholder="Any university"
            options={(universities || []).map((item) => ({ value: item._id, label: item.name }))}
            value={university}
            onChange={(event) => setUniversity(event.target.value)}
          />
          <Input
            id="maxRent"
            label="Max rent ($ / month)"
            type="number"
            min="1"
            placeholder="e.g. 500"
            value={maxRent}
            onChange={(event) => setMaxRent(event.target.value)}
            error={rentError}
          />
          <Button type="submit" className="sm:mt-7">
            <Search size={18} aria-hidden="true" />
            Search
          </Button>
        </form>
  
        <ul className="mt-6 flex flex-wrap gap-x-6 gap-y-2 text-sm font-medium text-neutral-600">
          {trustPoints.map((point) => (
            <li key={point} className="flex items-center gap-2">
              <Check size={16} aria-hidden="true" />
              {point}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-neutral-200 bg-white p-3">
        <img
          src={heroImage}
          alt="Bright furnished student living room"
          className="h-64 w-full rounded-xl object-cover sm:h-96 lg:h-[520px]"
        />
      </div>
    </section>
  )
}

export default HeroSection
```

- Line 11: the three "trust points" are data; lines 84–89 draw them with `.map`.
- Lines 15–17: three pieces of state: the chosen university id, the typed max rent and its error message. These are **controlled inputs**: the input shows what is in state (lines 64, 73) and every key press updates the state (lines 65, 74).
- Line 18: the university list comes from `getUniversities` through `useFetch`. `{ data: universities }` renames `data` to `universities`. The empty dependency list `[]` means "load once".
- Line 63: until the list arrives, `universities` is `null`, so `(universities || [])` gives an empty list to `.map` instead of crashing. Each university becomes `{ value: id, label: name }` for `Select`.
- Line 56: `noValidate` turns off the browser's own popups; we show our own error under the field.
- Line 37: `lg:grid-cols-[1.2fr_1fr]` → two columns (text + photo) on large screens, one column on phones.
- Line 9 and line 95: the hero photo is imported like a JavaScript module; Vite turns the import into the file's URL.

### FeaturedDorms.jsx

<div class="code-path">src/pages/landing/FeaturedDorms.jsx · 49 lines</div>

```jsx start=1
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import DormCard from '../../components/common/DormCard'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import useSavedDorms from '../../hooks/useSavedDorms'
import { getDorms } from '../../services/dormService'

function FeaturedDorms() {
  const { data: result, isLoading, error } = useFetch(() => getDorms({ sort: 'newest', limit: 3 }), [])
  const { canSave, isSaved, toggleSave } = useSavedDorms()

  // The landing page still works without this section (e.g. backend offline), so on error we just hide it
  if (error) return null

  return (
    <section className="border-y border-neutral-200 bg-white">
      <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6 sm:py-20">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Student favourites</p>
            <h2 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Homes close to campus</h2>
            <p className="mt-2 text-neutral-500">Carefully reviewed spaces with costs you can actually plan for.</p>
          </div>
          <Link
            to="/search"
            className="inline-flex items-center gap-2 self-start rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100 sm:self-auto"
          >
            View all homes
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        </div>

        {isLoading ? (
          <div className="py-16"><Loader size={32} label="Loading dorms" /></div>
        ) : (
          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {result.dorms.map((dorm) => (
              <DormCard key={dorm._id} dorm={dorm} showSaveButton={canSave}
                isSaved={isSaved(dorm._id)} onToggleSave={toggleSave} />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}

export default FeaturedDorms
```

- Line 10: load the 3 most recently confirmed dorms once.
- Line 11: everything the hearts need (see `useSavedDorms`, Chapter 5).
- Line 14: if loading fails (e.g. the backend is off), the whole section disappears. The landing page still works without it.
- Lines 34–43: **ternary rendering**: a loader while loading, otherwise the grid.
- Lines 38–41: one `DormCard` per dorm. `key={dorm._id}` gives every card a stable identity.

### HowItWorks.jsx (data + map)

<div class="code-path">src/pages/landing/HowItWorks.jsx · lines 1–19</div>

```jsx start=1
import { Search, Calculator, MessageCircle } from 'lucide-react'

const steps = [
  {
    Icon: Search,
    title: 'Search near your campus',
    text: 'Filter dorms by university, budget and room type.',
  },
  {
    Icon: Calculator,
    title: 'Compare true costs',
    text: 'See rent plus generator, electricity, internet and transport before you decide.',
  },
  {
    Icon: MessageCircle,
    title: 'Contact the owner',
    text: 'Message verified owners and read reviews from other students.',
  },
]
```

The steps are an array of objects. `Icon: Search` stores the **component itself** in the object; line 34 of the file draws it with `<step.Icon size={22} />`. Line 36 shows `0{index + 1}` → "01", "02", "03".

### DormCard.jsx — used here and on the search page

<div class="code-path">src/components/common/DormCard.jsx · 83 lines</div>

```jsx start=1
import { Link } from 'react-router-dom'
import { BedDouble, Heart, MapPin, Navigation, Star } from 'lucide-react'
import { calculateMonthlyTotal } from '../../utils/calculateCost'
import { formatPrice } from '../../utils/formatPrice'
import { GENDER_POLICIES, ROOM_TYPES } from '../../utils/constants'
import dormPlaceholder from '../../assets/images/placeholders/dorm-placeholder.jpg'

// Finds the label of a value in a constants list, e.g. 'girls' → 'Girls only'
function getLabel(list, value) {
  return list.find((item) => item.value === value)?.label || value
}

// dorm uses the ERD "listings" fields. distanceKm is only there when a university is selected.
// showSaveButton / isSaved / onToggleSave control the heart button.
function DormCard({ dorm, universityName, showSaveButton = false, isSaved = false, onToggleSave }) {
  const photoUrl = dorm.photos?.[0]?.url || dormPlaceholder
  const monthlyTotal = calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts })

  return (
    // "relative" + the title link's "after:inset-0" make the whole card clickable, while the heart stays its own button
    <article className="relative flex flex-col overflow-hidden rounded-xl border border-neutral-200 bg-white transition-shadow hover:shadow-md">
      <div className="relative h-48 bg-neutral-100">
        <img src={photoUrl} alt={dorm.title} loading="lazy" className="h-full w-full object-cover" />
        <span className="absolute left-3 top-3 rounded-full bg-white px-3 py-1 text-xs font-semibold text-neutral-700">
          {getLabel(GENDER_POLICIES, dorm.genderPolicy)}
        </span>
        {showSaveButton && (
          <button
            type="button"
            onClick={() => onToggleSave(dorm._id)}
            aria-label={isSaved ? `Remove ${dorm.title} from saved` : `Save ${dorm.title}`}
            aria-pressed={isSaved}
            className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white hover:bg-neutral-100"
          >
            <Heart size={18} className={isSaved ? 'fill-black' : ''} aria-hidden="true" />
          </button>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-2 p-5">
        <div className="flex items-center justify-between gap-2 text-sm text-neutral-500">
          <span className="flex items-center gap-1.5">
            <BedDouble size={15} aria-hidden="true" />
            {getLabel(ROOM_TYPES, dorm.roomType)}
          </span>
          {dorm.ratingAvg && (
            <span className="flex items-center gap-1 font-semibold text-black">
              <Star size={14} className="fill-black" aria-hidden="true" />
              {dorm.ratingAvg}
            </span>
          )}
        </div>

        <h3 className="text-lg font-bold tracking-tight">
          <Link to={`/dorms/${dorm._id}`} className="after:absolute after:inset-0 hover:underline">
            {dorm.title}
          </Link>
        </h3>

        <p className="flex items-center gap-1.5 text-sm text-neutral-500">
          <MapPin size={15} aria-hidden="true" />
          {dorm.location.address}, {dorm.location.city}
        </p>
        {dorm.distanceKm !== undefined && universityName && (
          <p className="flex items-center gap-1.5 text-sm font-medium text-neutral-700">
            <Navigation size={15} aria-hidden="true" />
            {dorm.distanceKm} km from {universityName}
          </p>
        )}

        <div className="mt-auto border-t border-neutral-100 pt-4">
          <p className="whitespace-nowrap">
            <span className="text-2xl font-extrabold tracking-tight">{formatPrice(dorm.rent)}</span>
            <span className="text-sm text-neutral-500"> / month rent</span>
          </p>
          <p className="mt-1 text-sm font-semibold text-neutral-700">≈ {formatPrice(monthlyTotal)}/month all-in</p>
        </div>
      </div>
    </article>
  )
}

export default DormCard
```

- Lines 9–11: `getLabel` turns a value into its label (`'girls'` → `'Girls only'`). `?.label` is safe if the value is unknown; `|| value` then shows the raw value.
- Line 15: the props. `showSaveButton`, `isSaved` and `onToggleSave` let the page decide about the heart; the card itself never talks to the server.
- Line 16: `dorm.photos?.[0]?.url` is the first photo, or `undefined` if there are no photos → then the placeholder image.
- Line 17: the "all-in" price comes from `calculateMonthlyTotal` (rent + extra costs), the rule in `CLAUDE.md`: "use it everywhere a total is shown".
- Line 21 + line 55: **the whole card is clickable**. The article is `relative`; the title link has `after:absolute after:inset-0`, which stretches an invisible layer of the link over the whole card. The heart has `z-10` so it stays above that layer and remains its own button.
- Lines 27–37: the heart. `aria-pressed` tells screen readers whether it is "on". The label changes between "Save X" and "Remove X from saved".
- Line 46: `dorm.ratingAvg && …` → the rating only shows when there is one.
- Lines 64–69: the distance line appears only when the search sent `distanceKm` **and** a university name exists.
- Line 23: `loading="lazy"` lets the browser download images only when they come near the screen.

### OwnerCta.jsx

<div class="code-path">src/pages/landing/OwnerCta.jsx · lines 15–21</div>

```jsx start=15
        <Link
          to="/register?role=owner"
          className="inline-flex shrink-0 items-center gap-2 self-start rounded-lg bg-white px-5 py-3 text-sm font-semibold text-black hover:bg-neutral-200 md:self-auto"
        >
          List your dorm
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
```

The button links to `/register?role=owner`. The Register page reads `role=owner` from the URL and preselects "Property owner" (Section 6.2).

## States handled

| State | Where | What the user sees |
|---|---|---|
| Loading | `FeaturedDorms` line 35 | A spinner in the "Homes close to campus" section. |
| Error | `FeaturedDorms` line 14 | The section is hidden; the rest of the page works. The hero then offers only "Any university". |
| Invalid input | `HeroSection` lines 23–26 | "Rent must be more than 0" under the field. |
| Success | `HeroSection` line 33 | The search page opens with the chosen filters. |
