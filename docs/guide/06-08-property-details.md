# 6.8 Screen 07 — Property details

**URL:** `/dorms/:id` · **Layout:** `MainLayout` · **Who:** everyone (the request form only for students)

Everything about one dorm: photos, facts, description, amenities, house rules, location with a map, the **true cost box** (with a live transport field), the owner, and the request form. On phones a price bar sticks to the bottom of the screen.

## Files used

| File | Job |
|---|---|
| `pages/dorms/DormDetails.jsx` | Loads the dorm, handles loading / 404 / error, arranges the sections. |
| `pages/dorms/DormHeader.jsx` | Chips, title, address, "Availability confirmed X days ago", Share and Save buttons. |
| `components/common/PhotoGallery.jsx` | Big photo, thumbnails, arrows on phones. |
| `components/common/AmenitiesList.jsx` | Icon + label per amenity (Chapter 5). |
| `pages/dorms/DormCostBox.jsx` | Rent + each extra cost + transport → month / semester / year + deposit. |
| `pages/dorms/DormLocation.jsx` | Address, distance to a university, Google Maps embed and link. |
| `pages/dorms/OwnerCard.jsx` | Owner initials, name, verified badge, "Member since". |
| `pages/dorms/RequestForm.jsx` | Students: message + move-in date → `sendRequest`. Guests: "Log in to contact the owner". Owners/admins: nothing. |
| `pages/dorms/MobileRequestBar.jsx` | Sticky price + "Send request" bar on phones. |
| `utils/calculateCost.js`, `utils/distance.js`, `utils/formatDate.js` | Totals, kilometres, "X days ago". |
| `services/dormService.js`, `services/requestService.js`, `services/universityService.js` | The data. |

## Main user action: sending a request to the owner

A logged-in student types a message and a move-in date and clicks **Send request**.

1. The page was opened from a card → **`AppRoutes`** matched `/dorms/:id` → **`DormDetails.jsx` line 23** reads `id` with `useParams()`.
2. Line 26: **`useFetch(() => getDorm(id), [id])`** → **`dormService.getDorm`** → `GET /api/dorms/:id` (or the mock) → `dorm`.
3. Line 118: `RequestForm` receives `dormId` and `ownerName` as props.
4. **`RequestForm.jsx` line 29–40**: the user is a student, so the form is shown (guests get a login button, other roles get nothing).
5. Typing → `setMessage`, `setMoveInDate` (controlled inputs, lines 79–80 and 91).
6. Click → **`handleSubmit`** (line 42): message at least 10 characters, a date, and not in the past (lines 47–52).
7. Line 56: **`requestService.sendRequest({ dormId, message, moveInDate })`** → **`api.js`** → `POST /api/requests`.
8. Success → line 57: green Alert "Your request was sent to Rana Haddad…", and lines 58–59 empty the form.
9. Failure → line 61: red Alert with the server's message or "Could not reach the server…".

On a phone, the student can reach the form from the bottom bar: **`MobileRequestBar.jsx` line 20** is a link to `#request-form`, the `id` of the form's section.

## Important code

### DormDetails.jsx — loading and the three early returns

<div class="code-path">src/pages/dorms/DormDetails.jsx · lines 22–73</div>

```jsx start=22
function DormDetails() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { data: dorm, isLoading, error, errorStatus, refetch } = useFetch(() => getDorm(id), [id])
  const { data: universities } = useFetch(getUniversities, [])
  const { canSave, isSaved, toggleSave } = useSavedDorms()

  // Back to the search with the same filters. If the page was opened directly (no history), go to /search.
  // React Router saves the history position in window.history.state.idx.
  const handleBack = () => (window.history.state?.idx > 0 ? navigate(-1) : navigate('/search'))

  const backButton = (
    <button type="button" onClick={handleBack} className="inline-flex items-center gap-2 text-sm font-semibold text-neutral-600 hover:text-black">
      <ArrowLeft size={16} aria-hidden="true" />
      Back to results
    </button>
  )

  if (isLoading && !dorm) return <div className="py-32"><Loader size={36} label="Loading dorm" /></div>

  if (errorStatus === 404) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState title="Dorm not found" message="This dorm does not exist anymore or was removed by its owner.">
          <Link to="/search" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">Browse dorms</Link>
        </EmptyState>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-xl space-y-4 px-4 py-16">
        {backButton}
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />Try again</Button>
        </Alert>
      </div>
    )
  }

  // Distance: from the student's own university if we know it (studentProfile.campus), else from the dorm's university
  const universityId = user?.studentProfile?.campus || dorm.university
  const university = (universities || []).find((item) => item._id === universityId)

  const facts = [
    { label: 'Capacity', value: `${dorm.capacity} ${dorm.capacity === 1 ? 'student' : 'students'}` },
    { label: 'Minimum lease', value: `${dorm.minLeaseMonths} months` },
    { label: 'Property', value: dorm.propertyType },
  ]
```

- Line 26: `errorStatus` (from `useFetch`) lets the page tell "not found" (404) apart from other errors.
- Line 27: the universities, needed for the distance.
- Line 32: **Back to results.** `navigate(-1)` goes back one step in history, so the search page comes back **with its filters** (they are in its URL). If the page was opened directly (from a shared link), there is no previous page in the app; React Router stores the history position in `window.history.state.idx`, so when it is 0 we go to `/search` instead.
- Line 41: first load → spinner. (`!dorm` so a reload keeps the old page visible.)
- Lines 43–51: 404 → `EmptyState` "Dorm not found" + "Browse dorms".
- Lines 53–63: any other error → Alert + "Try again" (`refetch`).
- Line 66: which university to measure from: the student's own university (`user.studentProfile.campus`, an ERD field) if the backend sends it, otherwise the dorm's university.
- Lines 69–73: the facts as data; `capacity === 1 ? 'student' : 'students'` writes the right plural.

<div class="code-path">src/pages/dorms/DormDetails.jsx · lines 75–124</div>

```jsx start=75
  return (
    <div className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-10">
      {backButton}

      <div className="mt-4 space-y-6">
        <DormHeader dorm={dorm} showSaveButton={canSave} isSaved={isSaved(dorm._id)} onToggleSave={toggleSave} />
        <PhotoGallery photos={dorm.photos} title={dorm.title} />
      </div>

      <div className="mt-10 grid gap-10 pb-12 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <dl className="grid grid-cols-3 gap-3">
            {facts.map((fact) => (
              <div key={fact.label} className="rounded-lg bg-neutral-50 p-3">
                <dt className="text-xs text-neutral-500">{fact.label}</dt>
                <dd className="mt-1 font-semibold capitalize">{fact.value}</dd>
              </div>
            ))}
          </dl>

          <section>
            <h2 className="text-xl font-bold">About this home</h2>
            <p className="mt-3 leading-relaxed text-neutral-700">{dorm.description}</p>
          </section>

          <section>
            <h2 className="text-xl font-bold">Amenities</h2>
            <div className="mt-4"><AmenitiesList amenities={dorm.amenities} /></div>
          </section>

          <section>
            <h2 className="text-xl font-bold">House rules</h2>
            <ul className="mt-3 list-disc space-y-1.5 pl-5 text-neutral-700">
              {dorm.rules.map((rule) => <li key={rule}>{rule}</li>)}
            </ul>
          </section>

          <DormLocation location={dorm.location} university={university} />
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <DormCostBox dorm={dorm} />
          <OwnerCard owner={dorm.owner} />
          <RequestForm dormId={dorm._id} ownerName={dorm.owner.fullName} />
        </aside>
      </div>

      <MobileRequestBar rent={dorm.rent} monthlyTotal={calculateMonthlyTotal({ rent: dorm.rent, costs: dorm.extraCosts })} />
    </div>
  )
```

- Line 84: two columns on large screens: content and a 380-px right column.
- Lines 86–93: a **description list** (`dl`, `dt`, `dd`) is the right HTML for label/value pairs.
- Line 108: one `<li>` per rule.
- Line 115: the right column is `sticky`, so the cost box stays visible while scrolling on desktop.
- Line 122: the bottom bar gets the rent and the all-in total (without transport).

### DormHeader.jsx — chips, freshness, share, save

<div class="code-path">src/pages/dorms/DormHeader.jsx · 73 lines</div>

```jsx start=1
import { useState } from 'react'
import { BadgeCheck, Heart, MapPin, Share2, TriangleAlert } from 'lucide-react'
import Button from '../../components/ui/Button'
import { GENDER_POLICIES, ROOM_TYPES } from '../../utils/constants'
import { formatDaysAgo, getDaysAgo } from '../../utils/formatDate'

// After this many days without the owner confirming, the availability may be out of date
const STALE_AFTER_DAYS = 30

const chipClasses = 'rounded-full bg-neutral-100 px-3 py-1 text-xs font-semibold text-neutral-700'

function DormHeader({ dorm, showSaveButton, isSaved, onToggleSave }) {
  const [shareMessage, setShareMessage] = useState('')
  const isStale = getDaysAgo(dorm.lastConfirmedAt) > STALE_AFTER_DAYS

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href)
      setShareMessage('Link copied')
    } catch {
      setShareMessage('Could not copy the link')
    }
    setTimeout(() => setShareMessage(''), 2000)
  }

  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="flex flex-wrap gap-2">
          <span className={chipClasses}>{ROOM_TYPES.find((item) => item.value === dorm.roomType)?.label}</span>
          <span className={chipClasses}>{GENDER_POLICIES.find((item) => item.value === dorm.genderPolicy)?.label}</span>
          {dorm.availability === 'full' && <span className="rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">Currently full</span>}
        </div>

        <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{dorm.title}</h1>

        <p className="mt-2 flex items-center gap-1.5 text-neutral-600">
          <MapPin size={16} aria-hidden="true" />
          {dorm.location.address}, {dorm.location.city}
        </p>

        {isStale ? (
          <p className="mt-3 inline-flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-1.5 text-sm font-medium text-amber-800">
            <TriangleAlert size={16} aria-hidden="true" />
            Availability confirmed {formatDaysAgo(dorm.lastConfirmedAt)}. Ask the owner if it is still free.
          </p>
        ) : (
          <p className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-neutral-700">
            <BadgeCheck size={16} aria-hidden="true" />
            Availability confirmed {formatDaysAgo(dorm.lastConfirmedAt)}
          </p>
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {/* Screen readers hear "Link copied" when it appears */}
        <span role="status" className="text-sm font-medium text-neutral-600">{shareMessage}</span>
        <Button variant="secondary" onClick={handleShare}>
          <Share2 size={16} aria-hidden="true" />
          Share
        </Button>
        {showSaveButton && (
          <Button variant="secondary" onClick={() => onToggleSave(dorm._id)} aria-pressed={isSaved}>
            <Heart size={16} className={isSaved ? 'fill-black' : ''} aria-hidden="true" />
            {isSaved ? 'Saved' : 'Save'}
          </Button>
        )}
      </div>
    </div>
  )
}

export default DormHeader
```

- Line 8: after 30 days without the owner confirming, availability may be out of date (the "freshness" idea from the use case diagram).
- Line 14: `getDaysAgo(lastConfirmedAt) > 30` → `isStale`.
- Lines 16–24: **Share** copies the page URL with the Clipboard API. Browsers can refuse (permissions, old browser) → the `catch` shows "Could not copy the link" instead of crashing. Line 23 clears the message after 2 seconds.
- Line 32: a "Currently full" chip when `availability === 'full'`.
- Lines 42–52: two versions of the freshness line: a normal one, or an amber warning when stale.
- Line 57: `role="status"` makes screen readers announce "Link copied".
- Lines 62–67: the Save button only for students and visitors (`showSaveButton` from `useSavedDorms().canSave`).

### PhotoGallery.jsx

<div class="code-path">src/components/common/PhotoGallery.jsx · 65 lines</div>

```jsx start=1
import { useState } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import dormPlaceholder from '../../assets/images/placeholders/dorm-placeholder.jpg'

const arrowClasses =
  'absolute top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 shadow hover:bg-white sm:hidden'

// Big photo + row of thumbnails. Click a thumbnail to show it big. On phones there are also arrows.
// photos: [{ url }] (listings.photos in the ERD)
function PhotoGallery({ photos, title }) {
  const [currentIndex, setCurrentIndex] = useState(0)
  const photoUrls = photos?.length ? photos.map((photo) => photo.url) : [dormPlaceholder]
  const lastIndex = photoUrls.length - 1

  // Arrows go round: after the last photo comes the first one again.
  // We use the "previous value" form of setState so fast double taps both count.
  const showPrevious = () => setCurrentIndex((index) => (index === 0 ? lastIndex : index - 1))
  const showNext = () => setCurrentIndex((index) => (index === lastIndex ? 0 : index + 1))

  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl bg-neutral-100">
        <img
          src={photoUrls[currentIndex]}
          alt={`${title}, photo ${currentIndex + 1} of ${photoUrls.length}`}
          className="h-64 w-full object-cover sm:h-96 lg:h-[440px]"
        />
        {photoUrls.length > 1 && (
          <>
            <button type="button" onClick={showPrevious} aria-label="Previous photo" className={`${arrowClasses} left-3`}>
              <ChevronLeft size={20} aria-hidden="true" />
            </button>
            <button type="button" onClick={showNext} aria-label="Next photo" className={`${arrowClasses} right-3`}>
              <ChevronRight size={20} aria-hidden="true" />
            </button>
            <span className="absolute bottom-3 right-3 rounded-full bg-black/70 px-2.5 py-1 text-xs font-semibold text-white">
              {currentIndex + 1} / {photoUrls.length}
            </span>
          </>
        )}
      </div>

      {photoUrls.length > 1 && (
        <div className="grid grid-cols-4 gap-3 sm:grid-cols-6">
          {photoUrls.map((url, index) => (
            <button
              key={url}
              type="button"
              onClick={() => setCurrentIndex(index)}
              aria-label={`Show photo ${index + 1}`}
              aria-current={index === currentIndex}
              className={`overflow-hidden rounded-lg ring-2 ring-offset-2 ${
                index === currentIndex ? 'ring-black' : 'ring-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={url} alt="" className="h-16 w-full object-cover sm:h-20" />
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default PhotoGallery
```

- Line 11: the index of the photo shown big.
- Line 12: no photos → one placeholder image, so the page never breaks.
- Lines 17–18: arrows go round (after the last photo comes the first). They use the **updater form** `setCurrentIndex((index) => …)`: React gives the latest value, so two very fast taps both count.
- Line 25: the `alt` text says which photo it is ("photo 2 of 3").
- Line 30 (`sm:hidden` in `arrowClasses`, line 6): arrows only on phones; bigger screens use the thumbnails.
- Lines 45–57: one button per thumbnail; the current one gets a black ring and `aria-current`.

### DormCostBox.jsx — the true cost, live

<div class="code-path">src/pages/dorms/DormCostBox.jsx · 72 lines</div>

```jsx start=1
import { useState } from 'react'
import { calculateCostTotals } from '../../utils/calculateCost'
import { formatPrice } from '../../utils/formatPrice'

// The true cost of living here: rent + every extra cost (+ transport the student types in)
function DormCostBox({ dorm }) {
  const [transportCost, setTransportCost] = useState('')

  // An empty or negative transport cost counts as 0
  const transportAmount = Math.max(0, Number(transportCost) || 0)
  const totals = calculateCostTotals({ rent: dorm.rent, costs: dorm.extraCosts, transportCost: transportAmount })

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <p>
        <span className="text-3xl font-extrabold tracking-tight">{formatPrice(dorm.rent)}</span>
        <span className="text-neutral-500"> / month rent</span>
      </p>

      <h2 className="mt-5 font-bold">True monthly cost</h2>
      <ul className="mt-3 divide-y divide-neutral-100 text-sm">
        <li className="flex justify-between py-2">
          <span className="text-neutral-600">Rent</span>
          <span className="font-semibold">{formatPrice(dorm.rent)}</span>
        </li>
        {dorm.extraCosts.map((cost) => (
          <li key={cost.name} className="flex justify-between py-2">
            <span className="text-neutral-600">{cost.name}</span>
            <span className="font-semibold">{formatPrice(cost.amount)}</span>
          </li>
        ))}
        <li className="flex items-center justify-between gap-3 py-2">
          <label htmlFor="transportCost" className="text-neutral-600">Transport per month</label>
          <span className="flex items-center gap-1">
            <span className="text-neutral-500">$</span>
            <input
              id="transportCost"
              type="number"
              min="0"
              placeholder="0"
              value={transportCost}
              onChange={(event) => setTransportCost(event.target.value)}
              className="w-20 rounded-lg border border-neutral-300 px-2 py-1 text-right font-semibold focus:outline-none focus:ring-2 focus:ring-black"
            />
          </span>
        </li>
      </ul>

      <div className="mt-2 flex items-baseline justify-between border-t-2 border-black pt-3">
        <span className="font-bold">Total per month</span>
        {/* aria-live: screen readers hear the new total when transport changes */}
        <span className="text-2xl font-extrabold tracking-tight" aria-live="polite">{formatPrice(totals.monthly)}</span>
      </div>
      <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
        <div className="rounded-lg bg-neutral-50 p-3">
          <p className="text-neutral-500">Per semester (4 months)</p>
          <p className="mt-1 text-lg font-bold">{formatPrice(totals.semester)}</p>
        </div>
        <div className="rounded-lg bg-neutral-50 p-3">
          <p className="text-neutral-500">Per year (12 months)</p>
          <p className="mt-1 text-lg font-bold">{formatPrice(totals.year)}</p>
        </div>
      </div>

      <p className="mt-4 text-sm text-neutral-600">
        Plus a one-time deposit of <strong className="text-black">{formatPrice(dorm.deposit)}</strong>.
      </p>
    </section>
  )
}

export default DormCostBox
```

- Line 7: what the student types in the transport field (text).
- Line 10: `Number('') || 0` → 0; `Math.max(0, …)` turns a negative number into 0.
- Line 11: **`calculateCostTotals`** gives `{ monthly, semester, year }` — the shared function required by `CLAUDE.md`.
- Every key press in the transport field updates the state → the component re-renders → the totals are recalculated. No button needed: this is **derived data**.
- Lines 26–31: one row per extra cost from the dorm's `extraCosts` array.
- Line 52: `aria-live="polite"` makes screen readers read the new total when it changes.

### DormLocation.jsx

<div class="code-path">src/pages/dorms/DormLocation.jsx · 45 lines</div>

```jsx start=1
import { ExternalLink, MapPin, Navigation } from 'lucide-react'
import { getDistanceKm } from '../../utils/distance'

// Address, distance to a university, a small Google Maps preview and a link to open Google Maps.
// university: the student's own university if we know it, otherwise the one the dorm is near.
function DormLocation({ location, university }) {
  const coordinates = `${location.lat},${location.lng}`

  return (
    <section>
      <h2 className="text-xl font-bold">Location</h2>
      <p className="mt-3 flex items-center gap-2 text-neutral-700">
        <MapPin size={16} aria-hidden="true" />
        {location.address}, {location.city}
      </p>
      {university && (
        <p className="mt-1 flex items-center gap-2 font-medium">
          <Navigation size={16} aria-hidden="true" />
          {getDistanceKm(university, location)} km from {university.shortName || university.name}
          <span className="text-sm font-normal text-neutral-500">(straight line)</span>
        </p>
      )}

      {/* Simple embed, no API key needed */}
      <iframe
        title={`Map of ${location.address}`}
        src={`https://maps.google.com/maps?q=${coordinates}&z=15&output=embed`}
        loading="lazy"
        className="mt-4 h-64 w-full rounded-xl border border-neutral-200"
      />
      <a
        href={`https://www.google.com/maps/search/?api=1&query=${coordinates}`}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-3 inline-flex items-center gap-2 text-sm font-semibold hover:underline"
      >
        Open in Google Maps
        <ExternalLink size={14} aria-hidden="true" />
        <span className="sr-only">(opens in a new tab)</span>
      </a>
    </section>
  )
}

export default DormLocation
```

- Line 7: `"33.89,35.48"` — the dorm's coordinates as text.
- Lines 16–22: the distance line only when a university is known, with "(straight line)" so nobody thinks it is the road distance.
- Lines 25–30: a Google Maps **iframe** embed that needs no API key. `title` describes the map for screen readers; `loading="lazy"` waits until it is near the screen.
- Lines 31–40: a link to the full Google Maps. `target="_blank"` opens a new tab; `rel="noopener noreferrer"` is the safe way to do it (the new tab cannot control our page).

### RequestForm.jsx — role-aware form

<div class="code-path">src/pages/dorms/RequestForm.jsx · lines 12–65</div>

```jsx start=12
const MIN_MESSAGE_LENGTH = 10

// "2026-10-30": the format a date input uses, so we can compare dates as text
function getTodayText() {
  return new Date().toISOString().slice(0, 10)
}

// Students send a request to the owner. Guests are asked to log in. Owners and admins see nothing.
function RequestForm({ dormId, ownerName }) {
  const { user } = useAuth()
  const [message, setMessage] = useState('')
  const [moveInDate, setMoveInDate] = useState('')
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  if (user && user.role !== ROLES.STUDENT) return null

  if (!user) {
    return (
      <section id="request-form" className="scroll-mt-24 rounded-xl border border-neutral-200 bg-white p-5 text-center">
        <p className="font-semibold">Interested in this home?</p>
        <Link to="/login" className="mt-3 block rounded-lg bg-black px-4 py-3 font-semibold text-white hover:bg-neutral-800">
          Log in to contact the owner
        </Link>
      </section>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    const formErrors = {}
    if (message.trim().length < MIN_MESSAGE_LENGTH) formErrors.message = `Write at least ${MIN_MESSAGE_LENGTH} characters`
    if (!moveInDate) formErrors.moveInDate = 'Choose a move-in date'
    else if (moveInDate < getTodayText()) formErrors.moveInDate = 'The move-in date cannot be in the past'
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      await sendRequest({ dormId, message: message.trim(), moveInDate })
      setSuccessMessage(`Your request was sent to ${ownerName}. You'll get a notification when they reply.`)
      setMessage('')
      setMoveInDate('')
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not send your request. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }
```

- Lines 15–17: `toISOString()` gives `"2026-10-30T…"`; the first 10 characters are the date in the same `YYYY-MM-DD` format a date input uses. Text in this format compares correctly with `<`, so line 50 can check "in the past" without a date library.
- Lines 22–27: all hooks are called **before** the early returns (rule of hooks: same hooks in the same order on every render).
- Line 29: owners and admins get `null` (nothing).
- Lines 31–40: visitors get a "Log in to contact the owner" box. `id="request-form"` is the target of the mobile bar link; `scroll-mt-24` leaves room for the sticky navbar when jumping there.
- Line 48: a template literal builds the message with the constant.

### OwnerCard.jsx and MobileRequestBar.jsx

<div class="code-path">src/pages/dorms/OwnerCard.jsx · lines 4–12</div>

```jsx start=4
// "Rana Haddad" → "RH"
function getInitials(fullName) {
  return fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()
}
```

`getInitials('Rana Haddad')` → split into words → first letter of each → join → keep 2 → uppercase → `"RH"`.

<div class="code-path">src/pages/dorms/MobileRequestBar.jsx · 25 lines</div>

```jsx start=1
import { Link } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { ROLES } from '../../utils/constants'
import { formatPrice } from '../../utils/formatPrice'

const buttonClasses = 'shrink-0 rounded-lg bg-black px-4 py-3 text-sm font-semibold text-white hover:bg-neutral-800'

// Price + "Send request" stuck to the bottom of the screen on phones (hidden on large screens)
function MobileRequestBar({ rent, monthlyTotal }) {
  const { user } = useAuth()

  return (
    <div className="sticky bottom-0 z-30 -mx-4 flex items-center justify-between gap-3 border-t border-neutral-200 bg-white px-4 py-3 sm:-mx-6 sm:px-6 lg:hidden">
      <div>
        <p className="font-extrabold">{formatPrice(rent)}<span className="text-sm font-normal text-neutral-500"> / month</span></p>
        <p className="text-xs text-neutral-500">≈ {formatPrice(monthlyTotal)} all-in</p>
      </div>
      {/* The link jumps down to the request form on this page */}
      {!user && <Link to="/login" className={buttonClasses}>Log in to contact</Link>}
      {user?.role === ROLES.STUDENT && <a href="#request-form" className={buttonClasses}>Send request</a>}
    </div>
  )
}

export default MobileRequestBar
```

- Line 13: `sticky bottom-0` keeps the bar at the bottom of the screen while scrolling, but it stops at the end of the page content (it never covers the footer). `lg:hidden` (end of the line) hides it on large screens, where the right column is visible.
- Lines 19–20: visitors get "Log in to contact"; students get "Send request"; other roles only see the price.

## States handled

| State | Code | What the user sees |
|---|---|---|
| Loading | `isLoading && !dorm` | Spinner. |
| Not found | `errorStatus === 404` | "Dorm not found" + "Browse dorms". |
| Other error | `error` | Alert + "Try again". |
| Stale availability | `isStale` | Amber warning "Ask the owner if it is still free". |
| Full | `availability === 'full'` | Black "Currently full" chip. |
| Request: field errors / loading / success / error | `RequestForm` | Errors under fields, "Sending...", green or red Alert. |
| Visitor / owner / admin | `RequestForm` role checks | Login box / nothing. |
| Share | `shareMessage` | "Link copied" or "Could not copy the link" for 2 seconds. |
