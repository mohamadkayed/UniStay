# 5. Core files line by line

These files are used by almost every screen. Once you understand them, every page becomes easy to read.

## services/api.js — the one axios instance

<div class="code-path">src/services/api.js · 16 lines</div>

```jsx start=1
import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// Send the saved token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

export default api
```

- Line 1: imports the axios library.
- Lines 3–5: `axios.create` makes **our own copy** of axios with settings. `baseURL` is put in front of every URL, so a service writes `/auth/login` and axios calls `http://localhost:5000/api/auth/login`.
- Line 4: `import.meta.env.VITE_API_URL` reads the value from `.env`. Vite only exposes variables whose name starts with `VITE_`.
- Lines 8–14: a **request interceptor**: a function axios runs **before every request**.
  - Line 9: read the token saved at login.
  - Lines 10–12: if there is one, add the header `Authorization: Bearer <token>`. This is how the backend will know who is calling (JWT authentication).
  - Line 13: return the (changed) settings so the request continues.
- Line 16: every service imports this instance, never axios itself.

## services/endpoints.js — every backend URL

<div class="code-path">src/services/endpoints.js · 33 lines</div>

```jsx start=1
export const AUTH_ENDPOINTS = {
  REGISTER: '/auth/register',
  VERIFY_EMAIL: (token) => `/auth/verify-email/${token}`,
  RESEND_VERIFICATION: '/auth/resend-verification',
  LOGIN: '/auth/login',
  FORGOT_PASSWORD: '/auth/forgot-password',
  RESET_PASSWORD: (token) => `/auth/reset-password/${token}`,
  ME: '/auth/me',
}

export const UNIVERSITY_ENDPOINTS = {
  LIST: '/universities',
}

export const DORM_ENDPOINTS = {
  LIST: '/dorms',
  DETAILS: (dormId) => `/dorms/${dormId}`,
}

export const REQUEST_ENDPOINTS = {
  SEND: '/requests',
}

export const SAVED_ENDPOINTS = {
  LIST: '/users/saved',
  TOGGLE: (dormId) => `/users/saved/${dormId}`,
}

export const NOTIFICATION_ENDPOINTS = {
  LIST: '/notifications',
  MARK_AS_READ: (notificationId) => `/notifications/${notificationId}/read`,
  MARK_ALL_AS_READ: '/notifications/read-all',
}
```

- Each group is an object of **constants**: `AUTH_ENDPOINTS.LOGIN` is `'/auth/login'`.
- Lines 3, 7, 17, 26, 31: some URLs contain an id, so they are small **functions**: `DORM_ENDPOINTS.DETAILS('5')` returns `'/dorms/5'`. The backticks are a **template literal**: `${dormId}` is replaced by the value.
- Why one file: if the backend renames a route, we change one line here and every page keeps working. This is a rule in `CLAUDE.md`.

## services/authService.js — the auth API

<div class="code-path">src/services/authService.js · 40 lines</div>

```jsx start=1
import api from './api'
import { AUTH_ENDPOINTS } from './endpoints'

// Each function returns the response body (response.data)

export async function register({ fullName, email, phone, password, role, gender }) {
  const response = await api.post(AUTH_ENDPOINTS.REGISTER, { fullName, email, phone, password, role, gender })
  return response.data
}

export async function verifyEmail(token) {
  const response = await api.get(AUTH_ENDPOINTS.VERIFY_EMAIL(token))
  return response.data
}

export async function resendVerification(email) {
  const response = await api.post(AUTH_ENDPOINTS.RESEND_VERIFICATION, { email })
  return response.data
}

// Resolves to { token, user }
export async function login({ email, password }) {
  const response = await api.post(AUTH_ENDPOINTS.LOGIN, { email, password })
  return response.data
}

export async function forgotPassword(email) {
  const response = await api.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, { email })
  return response.data
}

export async function resetPassword(token, password) {
  const response = await api.post(AUTH_ENDPOINTS.RESET_PASSWORD(token), { password })
  return response.data
}

export async function getMe() {
  const response = await api.get(AUTH_ENDPOINTS.ME)
  return response.data
}
```

Every function follows the same three-step pattern:

1. `async` — the function returns a **Promise** (a value that arrives later).
2. `await api.post(URL, body)` — send the request and wait for the answer. If the server answers with an error status (400, 401, 403, 500) or cannot be reached, axios **throws**, and the error goes to the page's `catch`.
3. `return response.data` — give back only the body (JSON) of the answer; pages don't need headers or status.

- Line 6: the parameters are written as `{ fullName, email, … }`. This is **destructuring**: the page passes one object and we pick the fields we need. Only those six fields are sent (line 7), never extra form fields like `confirmPassword`.
- Lines 11–14: `VERIFY_EMAIL(token)` builds the URL with the token from the email link.
- Line 21: the comment documents the answer shape `{ token, user }`, which `Login.jsx` uses.
- Lines 37–40: `getMe` (who am I?) exists for the contract but is **not used yet** (see "Known limitations", Chapter 11).

Note: `authService` has **no mock mode**. Register, login and the other auth calls always go to the real backend.

## services/mockApi.js — pretending to be a server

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

- Line 3: `USE_MOCK` is `true` only when `.env` says `VITE_USE_MOCK=true`. Values from `.env` are always **text**, so we compare with the string `'true'`.
- Lines 9–13: `mockResponse` returns a Promise that resolves after 400 ms, like a real network answer. `structuredClone` makes a deep copy, so if a page changes the object it received, the mock data stays correct.
- Lines 16–20: `mockError` rejects with an object shaped exactly like an axios error (`error.response.status`, `error.response.data.message`), so pages handle mock errors and real errors with the same code.

Chapter 9 explains mock mode completely.

## services/universityService.js

<div class="code-path">src/services/universityService.js · 12 lines</div>

```jsx start=1
import api from './api'
import { UNIVERSITY_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockResponse } from './mockApi'
import { mockUniversities } from '../utils/mockData'

// Resolves to [{ _id, name, shortName, city, lat, lng }]
export async function getUniversities() {
  if (USE_MOCK) return mockResponse(mockUniversities)

  const response = await api.get(UNIVERSITY_ENDPOINTS.LIST)
  return response.data
}
```

- Line 8: in mock mode, return the fake list and stop (`return` ends the function).
- Lines 10–11: otherwise ask the backend.

Every service from here on has this same **if mock → else real** shape.

## services/dormService.js — search and details

<div class="code-path">src/services/dormService.js · lines 49–75</div>

```jsx start=49
// filters: { university, city, minRent, maxRent, roomType, gender, amenities: ['wifi', 'ac'], sort, page, limit }
// Resolves to { dorms, total, page, pages }
export async function getDorms(filters = {}) {
  // Send only the filters that have a value; amenities go as a comma list ("wifi,ac")
  const params = {}
  Object.entries(filters).forEach(([key, value]) => {
    const isEmpty = value === '' || value === null || value === undefined || (Array.isArray(value) && value.length === 0)
    if (isEmpty) return
    params[key] = Array.isArray(value) ? value.join(',') : value
  })

  if (USE_MOCK) return mockResponse(searchMockDorms(params))

  const response = await api.get(DORM_ENDPOINTS.LIST, { params })
  return response.data
}

// Resolves to the full dorm, with owner { fullName, phone, isVerified }
export async function getDorm(dormId) {
  if (USE_MOCK) {
    const dorm = mockDorms.find((item) => item._id === dormId && item.status === 'approved')
    return dorm ? mockResponse(dorm) : mockError(404, 'This dorm does not exist or was removed.')
  }

  const response = await api.get(DORM_ENDPOINTS.DETAILS(dormId))
  return response.data
}
```

**`getDorms(filters)`** (lines 51–64) receives the filters object from the search page, for example `{ city: 'Beirut', amenities: ['wifi', 'ac'], page: 2 }`.

- Line 53: `params` will hold only the filters that have a value.
- Line 54: `Object.entries(filters)` turns the object into pairs: `[['city', 'Beirut'], ['amenities', ['wifi','ac']], …]`, and `forEach` visits each pair. `([key, value])` destructures the pair.
- Line 55: a value is "empty" if it is `''`, `null`, `undefined`, or an empty array.
- Line 56: empty values are skipped (`return` inside `forEach` skips to the next pair), so the URL stays clean.
- Line 57: arrays become comma text (`['wifi','ac']` → `'wifi,ac'`), which is what the API contract asks for.
- Line 60: mock mode → run the fake search (explained in Chapter 9).
- Line 62: `{ params }` makes axios add them to the URL: `/dorms?city=Beirut&amenities=wifi%2Cac&page=2`.
- The answer is `{ dorms, total, page, pages }`.

**`getDorm(dormId)`** (lines 67–75):

- Line 69: `find` returns the first dorm with this id **and** status `approved` (pending or rejected listings must not be visible).
- Line 70: the **ternary** operator `condition ? a : b`: if found, a normal answer; if not, a fake **404** error. The details page uses that 404 to show "Dorm not found".

## services/requestService.js

<div class="code-path">src/services/requestService.js · 16 lines</div>

```jsx start=1
import api from './api'
import { REQUEST_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockError, mockResponse } from './mockApi'
import { mockDorms } from '../utils/mockData'

// Student sends a request / inquiry to the owner of a dorm
export async function sendRequest({ dormId, message, moveInDate }) {
  if (USE_MOCK) {
    const dorm = mockDorms.find((item) => item._id === dormId)
    if (!dorm) return mockError(404, 'This dorm does not exist or was removed.')
    return mockResponse({ _id: `request-${Date.now()}`, dormId, message, moveInDate, status: 'pending' })
  }

  const response = await api.post(REQUEST_ENDPOINTS.SEND, { dormId, message, moveInDate })
  return response.data
}
```

- Line 7: the student sends `{ dormId, message, moveInDate }`, exactly the body in the API contract.
- Line 11: the mock creates a fake request object. `Date.now()` gives a different number each time, so ids are unique. Status starts as `'pending'` (the owner has not answered).

## services/userService.js — saved dorms

<div class="code-path">src/services/userService.js · 25 lines</div>

```jsx start=1
import api from './api'
import { SAVED_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockResponse } from './mockApi'
import { mockDorms, mockSavedDormIds } from '../utils/mockData'

// Saves the dorm, or unsaves it if it was already saved. Resolves to { saved: true/false }
export async function toggleSaveDorm(dormId) {
  if (USE_MOCK) {
    const index = mockSavedDormIds.indexOf(dormId)
    if (index === -1) mockSavedDormIds.push(dormId)
    else mockSavedDormIds.splice(index, 1)
    return mockResponse({ saved: index === -1 })
  }

  const response = await api.post(SAVED_ENDPOINTS.TOGGLE(dormId))
  return response.data
}

// Resolves to the list of dorms the student saved
export async function getSavedDorms() {
  if (USE_MOCK) return mockResponse(mockDorms.filter((dorm) => mockSavedDormIds.includes(dorm._id)))

  const response = await api.get(SAVED_ENDPOINTS.LIST)
  return response.data
}
```

- `toggleSaveDorm` saves the dorm if it was not saved, and unsaves it if it was. The server answers `{ saved: true }` or `{ saved: false }`.
- Line 9: `indexOf` returns the position of the id in the array, or `-1` if it is not there.
- Lines 10–11: not there → `push` (save). There → `splice(index, 1)` removes one item at that position (unsave).
- Line 12: `index === -1` is `true` exactly when we just saved it.
- Line 21: `filter` keeps only the dorms whose id is in the saved list.

## services/notificationService.js

<div class="code-path">src/services/notificationService.js · 40 lines</div>

```jsx start=1
import api from './api'
import { NOTIFICATION_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockError, mockResponse } from './mockApi'
import { mockNotifications } from '../utils/mockData'

// Resolves to { notifications, unreadCount }. With unreadOnly, only unread ones come back.
export async function getNotifications({ unreadOnly = false } = {}) {
  if (USE_MOCK) {
    const notifications = mockNotifications.filter((item) => !unreadOnly || !item.isRead)
    const unreadCount = mockNotifications.filter((item) => !item.isRead).length
    return mockResponse({ notifications, unreadCount })
  }

  const response = await api.get(NOTIFICATION_ENDPOINTS.LIST, { params: unreadOnly ? { unread: true } : {} })
  return response.data
}

export async function markAsRead(notificationId) {
  if (USE_MOCK) {
    const notification = mockNotifications.find((item) => item._id === notificationId)
    if (!notification) return mockError(404, 'Notification not found.')
    notification.isRead = true
    return mockResponse(notification)
  }

  const response = await api.patch(NOTIFICATION_ENDPOINTS.MARK_AS_READ(notificationId))
  return response.data
}

export async function markAllAsRead() {
  if (USE_MOCK) {
    mockNotifications.forEach((item) => {
      item.isRead = true
    })
    return mockResponse({ message: 'All notifications marked as read.' })
  }

  const response = await api.patch(NOTIFICATION_ENDPOINTS.MARK_ALL_AS_READ)
  return response.data
}
```

- Line 7: `{ unreadOnly = false } = {}` means: the function takes an options object; if nothing is passed, use `{}`; if `unreadOnly` is missing, it is `false`. So `getNotifications()` and `getNotifications({ unreadOnly: true })` both work.
- Line 9: keep a notification if we want all of them **or** it is unread.
- Line 10: count the unread ones (the badge number).
- Line 14: real mode sends `?unread=true` only when asked.
- Lines 18–28: mark one as read. The mock changes the object in the array, so the change is remembered until the page is reloaded.
- Lines 30–40: mark all as read. `PATCH` is the HTTP method for "change part of something".

## hooks/useAuth.js

<div class="code-path">src/hooks/useAuth.js · 8 lines</div>

```jsx start=1
import { useContext } from 'react'
import { AuthContext } from '../context/AuthContext'

function useAuth() {
  return useContext(AuthContext)
}

export default useAuth
```

A **custom hook** is a function whose name starts with `use` and that calls other hooks. `useAuth()` is just a shorter way to write `useContext(AuthContext)`, so components don't need to import the Context object. Example: `const { user, logout } = useAuth()`.

## hooks/useFetch.js — loading data for a page

<div class="code-path">src/hooks/useFetch.js · 54 lines</div>

```jsx start=1
import { useEffect, useState } from 'react'
import { getErrorMessage } from '../utils/getErrorMessage'

// Runs a GET function from services/ and gives back { data, isLoading, error, errorStatus, refetch }.
// It runs again whenever something in `dependencies` changes (e.g. the search filters).
// Example: const { data, isLoading, error } = useFetch(() => getDorm(dormId), [dormId])
function useFetch(fetchData, dependencies = []) {
  const [reloadCount, setReloadCount] = useState(0)
  // One text key for "which request is this", so we know if the saved result is for the current request
  const requestKey = JSON.stringify([...dependencies, reloadCount])
  const [result, setResult] = useState({ requestKey: null, data: null, error: '', errorStatus: null })

  useEffect(() => {
    // If the dependencies change before the answer arrives, ignore the old answer
    let isOutdated = false

    fetchData()
      .then((data) => {
        if (!isOutdated) setResult({ requestKey, data, error: '', errorStatus: null })
      })
      .catch((error) => {
        if (!isOutdated) {
          setResult({
            requestKey,
            data: null,
            error: getErrorMessage(error, 'Something went wrong. Please try again.'),
            // e.g. 404, so a page can show "not found" instead of a general error
            errorStatus: error.response?.status || null,
          })
        }
      })

    return () => {
      isOutdated = true
    }
    // fetchData is a new function on every render, so we only re-run when the request key changes
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [requestKey])

  // Still loading while the result we have belongs to an older request
  const isLoading = result.requestKey !== requestKey

  return {
    // The old data stays while the new request loads, so a list does not go blank between filter changes
    data: result.data,
    isLoading,
    // An old error is hidden while we try again
    error: isLoading ? '' : result.error,
    errorStatus: isLoading ? null : result.errorStatus,
    refetch: () => setReloadCount(reloadCount + 1),
  }
}

export default useFetch
```

Every page that **reads** data (search, details, notifications, universities) needs the same things: start the request, show a loader, keep the answer or the error, and maybe try again. `useFetch` does it once for everyone.

How to use it:

```text
const { data, isLoading, error, errorStatus, refetch } = useFetch(() => getDorm(id), [id])
```

The first argument is a function that **starts** the request. The second is a list of values: when one of them changes, the request runs again.

- Line 8: `reloadCount` grows by one each time `refetch()` is called (line 50), which makes the request run again ("Try again" buttons).
- Line 10: `requestKey` is one piece of text that describes the request, for example `'["5",0]'` (dorm id 5, never reloaded). When the id changes or `refetch` is called, the key changes.
- Line 11: one state object holds the last answer **and** the key of the request it belongs to.
- Line 13: `useEffect` runs the code **after** the component appears, and again whenever something in its dependency list (line 38) changes, here the `requestKey`.
- Line 15: `isOutdated` protects against **old answers**. If the user changes a filter quickly, two requests are running; the cleanup function (lines 33–35) runs before the next effect and marks the first one outdated, so its late answer is ignored.
- Lines 17–20: call the service; when the Promise resolves, save the data.
- Lines 21–31: when it fails, save a readable message (with `getErrorMessage`) and the HTTP status (`?.` is **optional chaining**: if `error.response` is missing, the result is `undefined` instead of a crash).
- Lines 36–37: the lint rule wants `fetchData` in the dependency list, but it is a new function on every render, which would run the request in an endless loop. The comment explains why we turn the rule off for this one line.
- Line 41: **we are loading while the saved result belongs to another request key.** This means we never need `setIsLoading(true)`; loading is calculated.
- Line 45: the old data stays visible while the new request loads (the search grid fades instead of going blank).
- Line 48: an old error is hidden while trying again.

## hooks/useSavedDorms.js — the save heart

<div class="code-path">src/hooks/useSavedDorms.js · 49 lines</div>

```jsx start=1
import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import useAuth from './useAuth'
import useFetch from './useFetch'
import { getSavedDorms, toggleSaveDorm } from '../services/userService'
import { ROLES } from '../utils/constants'
import { getErrorMessage } from '../utils/getErrorMessage'

// Everything the heart (save) button on a dorm card needs, shared by the landing and search pages
function useSavedDorms() {
  const navigate = useNavigate()
  const { user } = useAuth()
  const isStudent = user?.role === ROLES.STUDENT

  // Only students have saved dorms; for everyone else start with an empty list
  const { data: savedDorms } = useFetch(() => (isStudent ? getSavedDorms() : Promise.resolve([])), [isStudent])
  // Saves/unsaves done on this page: { dormId: true/false }. They win over the list loaded above.
  const [changes, setChanges] = useState({})
  const [saveError, setSaveError] = useState('')

  const isSaved = (dormId) => {
    if (dormId in changes) return changes[dormId]
    return (savedDorms || []).some((dorm) => dorm._id === dormId)
  }

  const toggleSave = async (dormId) => {
    if (!user) {
      navigate('/login')
      return
    }
    setSaveError('')
    try {
      const result = await toggleSaveDorm(dormId)
      setChanges({ ...changes, [dormId]: result.saved })
    } catch (error) {
      setSaveError(getErrorMessage(error, 'Could not save this dorm. Please try again.'))
    }
  }

  return {
    // Visitors see the heart (it sends them to log in); owners and admins can't save dorms
    canSave: !user || isStudent,
    isSaved,
    toggleSave,
    saveError,
  }
}

export default useSavedDorms
```

Used by `FeaturedDorms` (landing) and `SearchResults` (search) and `DormDetails`.

- Line 13: `user?.role` is safe even when nobody is logged in (`user` is `null`).
- Line 16: a student loads their saved dorms; for anyone else we return an already-finished Promise with an empty list (`Promise.resolve([])`), so `useFetch` can be used the same way.
- Line 18: `changes` remembers what the user saved or unsaved **on this page**, as `{ '5': true, '2': false }`. Lines 22–23: a change wins over the loaded list.
- Line 22: `dormId in changes` checks whether the object has that key.
- Lines 27–30: a visitor who clicks the heart is sent to the login page.
- Line 34: `{ ...changes, [dormId]: result.saved }` copies the old object and sets one key. `[dormId]` in square brackets means "the key is the **value** of `dormId`". We must create a **new** object; changing the old one would not re-render.
- Line 42: visitors see the heart (to be invited to log in); owners and admins never see it.

## components/common/ProtectedRoute.jsx

<div class="code-path">src/components/common/ProtectedRoute.jsx · 14 lines</div>

```jsx start=1
import { Navigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'

// Shows the page only to logged-in users (and only to the given roles, if any)
function ProtectedRoute({ allowedRoles, children }) {
  const { user } = useAuth()

  if (!user) return <Navigate to="/login" replace />
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />

  return children
}

export default ProtectedRoute
```

- Line 5: `children` is the page written inside `<ProtectedRoute>…</ProtectedRoute>` in `AppRoutes`.
- Line 8: nobody logged in → `<Navigate>` immediately changes the URL to `/login`. `replace` replaces the history entry, so the Back button does not return to the protected page.
- Line 9: if `allowedRoles` was given and does not include the user's role → home page.
- Line 11: otherwise show the page.

<div class="tip">

**Important for the defense:** this only hides pages in the browser. A user can edit `localStorage` and pretend to be an admin in the UI. Real protection must be done by the **backend**, which checks the token on every request.

</div>

## components/common/GuestRoute.jsx

<div class="code-path">src/components/common/GuestRoute.jsx · 14 lines</div>

```jsx start=1
import { Navigate } from 'react-router-dom'
import useAuth from '../../hooks/useAuth'
import { DASHBOARD_PATHS } from '../../utils/constants'

// For /login and /register: a user who is already logged in goes to their dashboard
function GuestRoute({ children }) {
  const { user } = useAuth()

  if (user) return <Navigate to={DASHBOARD_PATHS[user.role]} replace />

  return children
}

export default GuestRoute
```

The opposite of `ProtectedRoute`: on `/login` and `/register`, a user who is **already** logged in is sent to their dashboard.

## utils/constants.js — fixed lists

<div class="code-path">src/utils/constants.js · 65 lines</div>

```jsx start=1
export const ROLES = {
  STUDENT: 'student',
  OWNER: 'owner',
  ADMIN: 'admin',
}

// Where each role lands after logging in
export const DASHBOARD_PATHS = {
  student: '/student',
  owner: '/owner',
  admin: '/admin',
}

// Values match users.gender in the ERD
export const GENDERS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
]

// Values match listings.genderPolicy in the ERD (who can live in the dorm)
export const GENDER_POLICIES = [
  { value: 'boys', label: 'Boys only' },
  { value: 'girls', label: 'Girls only' },
  { value: 'mixed', label: 'Mixed' },
]

export const ROOM_TYPES = [
  { value: 'single', label: 'Single room' },
  { value: 'double', label: 'Double room' },
  { value: 'shared', label: 'Shared room' },
]

export const AMENITIES = [
  { value: 'wifi', label: 'Wi-Fi' },
  { value: 'generator', label: 'Generator 24/7' },
  { value: 'ac', label: 'AC' },
  { value: 'furnished', label: 'Furnished' },
  { value: 'laundry', label: 'Laundry' },
  { value: 'kitchen', label: 'Kitchen' },
  { value: 'parking', label: 'Parking' },
  { value: 'security', label: 'Security' },
]

export const CITIES = ['Beirut', 'Jbeil', 'Tripoli', 'Saida']

// Values match the "sort" query of GET /api/dorms
export const SORT_OPTIONS = [
  { value: 'newest', label: 'Recently confirmed' },
  { value: 'price_asc', label: 'Rent: low to high' },
  { value: 'price_desc', label: 'Rent: high to low' },
  { value: 'distance', label: 'Closest to campus' },
]

// Values match notifications.type
export const NOTIFICATION_TYPES = {
  INQUIRY_REPLY: 'inquiry_reply',
  NEW_INQUIRY: 'new_inquiry',
  PRICE_DROP: 'price_drop',
  DORM_AVAILABLE: 'dorm_available',
  ROOMMATE_REQUEST: 'roommate_request',
  REVIEW_REPLY: 'review_reply',
  LISTING_APPROVED: 'listing_approved',
  LISTING_REJECTED: 'listing_rejected',
  AVAILABILITY_REMINDER: 'availability_reminder',
}
```

- Lines 1–5: `ROLES` — use `ROLES.STUDENT` instead of typing `'student'`, so a typo becomes an error instead of a silent bug.
- Lines 8–12: `DASHBOARD_PATHS` — where each role goes after login.
- Lines 15–18: `GENDERS` — the user's own gender (`users.gender` in the ERD), used by Register.
- Lines 21–25: `GENDER_POLICIES` — who may live in a dorm (`listings.genderPolicy`: boys, girls, mixed).
- Lines 27–42: room types and amenities as `{ value, label }`: `value` is what the API uses, `label` is what people read.
- Line 44: the cities of the search filter.
- Lines 47–52: the sort options; the values match the API contract's `sort` query.
- Lines 55–65: every notification type; `NotificationItem` picks an icon for each.

## utils/validators.js — form checks

<div class="code-path">src/utils/validators.js · 26 lines</div>

```jsx start=1
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Lebanese numbers are 8 digits (without the +961 prefix)
export function isValidLebanesePhone(phone) {
  return /^\d{8}$/.test(phone)
}

// Each password rule as true/false. Used for the live checklist and for getPasswordError.
export function getPasswordChecks(password) {
  return {
    hasMinLength: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
  }
}

// Returns an error message, or an empty string if the password is fine
export function getPasswordError(password) {
  const checks = getPasswordChecks(password)
  if (!checks.hasMinLength) return 'Password must be at least 8 characters'
  if (!checks.hasLetter) return 'Password must contain at least one letter'
  if (!checks.hasNumber) return 'Password must contain at least one number'
  return ''
}
```

- Line 2: a **regular expression** (pattern). `^[^\s@]+@[^\s@]+\.[^\s@]+$` means: some characters without spaces or @, then @, then more, then a dot, then more. Good enough for forms; the backend checks again.
- Line 7: `^\d{8}$` means exactly 8 digits from start (`^`) to end (`$`). Lebanese numbers are 8 digits without `+961`.
- Lines 11–17: `getPasswordChecks` returns each rule as `true`/`false`. The live checklist on the reset password page (`PasswordRules`) uses it.
- Lines 20–26: `getPasswordError` returns the **first** broken rule as a message, or `''` (empty text = no error). Because it uses `getPasswordChecks`, the error messages and the checklist can never disagree.

## utils/calculateCost.js — the true cost

<div class="code-path">src/utils/calculateCost.js · 19 lines</div>

```jsx start=1
const MONTHS_PER_SEMESTER = 4
const MONTHS_PER_YEAR = 12

// True monthly cost = rent + every extra cost + transport.
// costs is a list like [{ name: 'Generator', amount: 60 }] (listings.extraCosts in the ERD)
export function calculateMonthlyTotal({ rent, costs = [], transportCost = 0 }) {
  const extrasTotal = costs.reduce((sum, cost) => sum + cost.amount, 0)
  return rent + extrasTotal + transportCost
}

// The same true cost per month, per semester (4 months) and per year (12 months)
export function calculateCostTotals({ rent, costs = [], transportCost = 0 }) {
  const monthly = calculateMonthlyTotal({ rent, costs, transportCost })
  return {
    monthly,
    semester: monthly * MONTHS_PER_SEMESTER,
    year: monthly * MONTHS_PER_YEAR,
  }
}
```

- Line 7: `reduce` walks through the costs and adds them up. It starts at `0` (the last argument); for each cost it returns `sum + cost.amount`.
- Line 8: the true monthly cost = rent + extras + transport.
- Lines 1–2 and 16–17: a semester is counted as 4 months, a year as 12. Named constants explain the numbers.
- Default values (`costs = []`, `transportCost = 0`) mean the function also works when there are no extra costs.

Example with the Bliss Street dorm: rent 390 + generator 50 + electricity 20 + water 8 + internet 15 = **483 per month**, 1,932 per semester, 5,796 per year.

## utils/distance.js — kilometres between two points

<div class="code-path">src/utils/distance.js · 19 lines</div>

```jsx start=1
const EARTH_RADIUS_KM = 6371

function toRadians(degrees) {
  return (degrees * Math.PI) / 180
}

// Straight-line distance in km between two points { lat, lng } (Haversine formula), e.g. 1.4
// It ignores roads, so the real walking/driving distance is a bit longer.
export function getDistanceKm(from, to) {
  const latDifference = toRadians(to.lat - from.lat)
  const lngDifference = toRadians(to.lng - from.lng)

  const a =
    Math.sin(latDifference / 2) ** 2 +
    Math.cos(toRadians(from.lat)) * Math.cos(toRadians(to.lat)) * Math.sin(lngDifference / 2) ** 2
  const distanceKm = 2 * EARTH_RADIUS_KM * Math.asin(Math.sqrt(a))

  return Math.round(distanceKm * 10) / 10
}
```

The **Haversine formula** gives the straight-line distance between two GPS points on a sphere (the Earth).

- Lines 3–5: trigonometry in JavaScript works with **radians**, so degrees are converted (180° = π radians).
- Lines 10–11: the difference in latitude and longitude.
- Lines 13–16: the Haversine formula. `**` means "to the power of".
- Line 18: round to 1 decimal: 0.347 × 10 = 3.47 → round → 3 → ÷ 10 = 0.3.

Why straight-line: real road distance needs a paid routing API, which `CLAUDE.md` puts out of scope. The page says "(straight line)" so the user is not misled.

## utils/formatPrice.js, formatDate.js, timeAgo.js

<div class="code-path">src/utils/formatPrice.js · 4 lines</div>

```jsx start=1
// formatPrice(1200) → "$1,200"
export function formatPrice(amount) {
  return `$${amount.toLocaleString('en-US')}`
}
```

`toLocaleString('en-US')` adds thousands separators: `1200` → `"1,200"`.

<div class="code-path">src/utils/formatDate.js · 18 lines</div>

```jsx start=1
const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24

// How many whole days ago a date was, e.g. getDaysAgo('2026-10-28') on Oct 30 → 2
export function getDaysAgo(dateString) {
  return Math.floor((Date.now() - new Date(dateString).getTime()) / MILLISECONDS_PER_DAY)
}

// "today", "1 day ago", "12 days ago"
export function formatDaysAgo(dateString) {
  const days = getDaysAgo(dateString)
  if (days <= 0) return 'today'
  return days === 1 ? '1 day ago' : `${days} days ago`
}

// "March 2024"
export function formatMonthYear(dateString) {
  return new Date(dateString).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
}
```

- Line 5: subtracting two dates gives milliseconds; dividing by the milliseconds in a day gives days; `Math.floor` drops the fraction.
- Line 17: the browser formats the date as "March 2024".

<div class="code-path">src/utils/timeAgo.js · 19 lines</div>

```jsx start=1
const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// "just now", "5m ago", "2h ago", "3d ago", and the date ("Oct 20") after a week
export function timeAgo(dateString) {
  const difference = Date.now() - new Date(dateString).getTime()

  if (difference < MINUTE) return 'just now'
  if (difference < HOUR) return `${Math.floor(difference / MINUTE)}m ago`
  if (difference < DAY) return `${Math.floor(difference / HOUR)}h ago`
  if (difference < 7 * DAY) return `${Math.floor(difference / DAY)}d ago`
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// true if the date is on today's calendar day (used for the "Today" group)
export function isToday(dateString) {
  return new Date(dateString).toDateString() === new Date().toDateString()
}
```

- Lines 1–3: time units in milliseconds, built from each other so they are easy to check.
- Lines 9–13: the first matching rule wins: under a minute → "just now", under an hour → minutes, under a day → hours, under a week → days, otherwise the date.
- Line 18: `toDateString()` gives "Fri Oct 30 2026"; two dates are on the same day when these texts are equal.

## utils/getErrorMessage.js — one place for error text

<div class="code-path">src/utils/getErrorMessage.js · 8 lines</div>

```jsx start=1
// Turns an axios error into a message we can show in an Alert
export function getErrorMessage(error, fallbackMessage) {
  // The server answered with its own message
  if (error.response?.data?.message) return error.response.data.message
  // The request never reached the server (backend down, no internet)
  if (!error.response) return 'Could not reach the server. Please try again later.'
  return fallbackMessage
}
```

- Line 4: the backend sent its own message (e.g. "Invalid email or password") → show it.
- Line 6: no `response` at all means the request never reached a server (backend not running, no internet).
- Line 7: otherwise use the text the page gave as fallback.

## components/ui/Button.jsx

<div class="code-path">src/components/ui/Button.jsx · 38 lines</div>

```jsx start=1
import { Loader2 } from 'lucide-react'

const variantClasses = {
  primary: 'bg-black text-white hover:bg-neutral-800',
  secondary: 'border border-neutral-300 bg-white text-neutral-900 hover:bg-neutral-100',
  ghost: 'text-neutral-700 hover:bg-neutral-100',
}

// md: normal buttons. lg: the big main button of a form (auth screens).
const sizeClasses = {
  md: 'px-4 py-2.5 text-sm',
  lg: 'px-5 py-3.5 text-base',
}

function Button({
  children,
  variant = 'primary',
  size = 'md',
  type = 'button',
  isLoading = false,
  disabled = false,
  className = '',
  ...rest
}) {
  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      className={`inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50 ${sizeClasses[size]} ${variantClasses[variant]} ${className}`}
      {...rest}
    >
      {isLoading && <Loader2 size={16} className="animate-spin" aria-hidden="true" />}
      {children}
    </button>
  )
}

export default Button
```

- Lines 3–7 and 10–13: the look of each **variant** and **size**, chosen by props.
- Lines 15–24: default prop values (`variant = 'primary'`…). `...rest` collects every other prop (like `onClick` or `aria-pressed`) and line 30 passes them to the real `<button>`.
- Line 19: `type = 'button'` by default, because a `<button>` inside a `<form>` would otherwise submit the form.
- Line 28: the button is disabled while loading, so a form cannot be sent twice.
- Line 29: `focus-visible:ring-2` draws a ring for keyboard users; `disabled:opacity-50` greys it out.
- Line 32: `isLoading && <Loader2 …/>` — the **&&** pattern: show the spinner only when loading.

## components/ui/Input.jsx

<div class="code-path">src/components/ui/Input.jsx · 47 lines</div>

```jsx start=1
import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// prefix is optional fixed text shown inside the input on the left, e.g. "+961"
function Input({ label, id, error, type = 'text', prefix, className = '', ...rest }) {
  const [isPasswordVisible, setIsPasswordVisible] = useState(false)

  const isPassword = type === 'password'
  const inputType = isPassword && isPasswordVisible ? 'text' : type

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-900">
        {label}
      </label>
      <div className="relative">
        {prefix && (
          <span className="pointer-events-none absolute inset-y-0 left-0 flex items-center border-r border-neutral-300 px-3 text-sm font-medium text-neutral-600">
            {prefix}
          </span>
        )}
        <input
          id={id}
          type={inputType}
          aria-invalid={error ? 'true' : 'false'}
          className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black ${
            error ? 'border-red-500' : 'border-neutral-300'
          } ${isPassword ? 'pr-10' : ''} ${prefix ? 'pl-16' : ''}`}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setIsPasswordVisible(!isPasswordVisible)}
            aria-label={isPasswordVisible ? 'Hide password' : 'Show password'}
            className="absolute inset-y-0 right-0 flex items-center px-3 text-neutral-500 hover:text-neutral-900 focus:outline-none focus-visible:text-black"
          >
            {isPasswordVisible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  )
}

export default Input
```

- Line 5: `prefix` (e.g. `"+961"`) is optional.
- Line 6: each input remembers if its password is visible. Each `Input` has its own state.
- Line 9: a password input becomes a text input while visible.
- Line 13: `<label htmlFor={id}>` connects the label to the input: clicking the label focuses the input, and screen readers read the label. (`htmlFor` is JSX for the HTML `for` attribute.)
- Line 25: `aria-invalid` tells screen readers the field has an error.
- Lines 26–28: the border turns red when there is an error; extra padding makes room for the eye button and the prefix.
- Lines 31–40: the eye button toggles visibility. `!isPasswordVisible` flips `true`/`false`.
- Line 42: the error message under the field (a `CLAUDE.md` rule).

## components/ui/Select.jsx

<div class="code-path">src/components/ui/Select.jsx · 32 lines</div>

```jsx start=1
// options is a list of strings (['Beirut', 'Saida']) or of { value, label } objects
function Select({ label, id, options, error, placeholder = 'Select...', className = '', ...rest }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-neutral-900">
        {label}
      </label>
      <select
        id={id}
        aria-invalid={error ? 'true' : 'false'}
        className={`w-full rounded-lg border bg-white px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black ${
          error ? 'border-red-500' : 'border-neutral-300'
        }`}
        {...rest}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value
          const text = typeof option === 'string' ? option : option.label
          return (
            <option key={value} value={value}>
              {text}
            </option>
          )
        })}
      </select>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </div>
  )
}

export default Select
```

- Lines 18–19: the options can be plain strings (`CITIES`) or `{ value, label }` objects (`ROOM_TYPES`); `typeof` checks which.
- Line 16: an empty first option like "Any city" (value `''` means "no filter"). Passing `placeholder=""` removes it (the sort box always has a value).
- Line 21: `key` helps React track list items (Chapter 8).

## components/ui/Alert.jsx

<div class="code-path">src/components/ui/Alert.jsx · 23 lines</div>

```jsx start=1
import { CheckCircle2, AlertCircle, Info } from 'lucide-react'

const typeStyles = {
  success: { classes: 'border-green-200 bg-green-50 text-green-800', Icon: CheckCircle2 },
  error: { classes: 'border-red-200 bg-red-50 text-red-800', Icon: AlertCircle },
  info: { classes: 'border-neutral-200 bg-neutral-50 text-neutral-800', Icon: Info },
}

function Alert({ type = 'info', children, className = '' }) {
  const { classes, Icon } = typeStyles[type]

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-lg border px-4 py-3 text-sm ${classes} ${className}`}
    >
      <Icon size={18} className="mt-0.5 shrink-0" aria-hidden="true" />
      <div>{children}</div>
    </div>
  )
}

export default Alert
```

- Lines 3–7: one object per type with its colors and icon. Line 10 picks the right one.
- Line 14: `role="alert"` makes screen readers announce errors immediately; `role="status"` announces success and info politely.
- Line 17: an icon stored in a variable must have a capital letter (`Icon`) to be used as a component.

## components/ui/Loader.jsx, EmptyState.jsx

<div class="code-path">src/components/ui/Loader.jsx · 12 lines</div>

```jsx start=1
import { Loader2 } from 'lucide-react'

function Loader({ size = 24, label = 'Loading...' }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 text-neutral-500">
      <Loader2 size={size} className="animate-spin" aria-hidden="true" />
      <span className="sr-only">{label}</span>
    </div>
  )
}

export default Loader
```

`sr-only` hides the text visually but screen readers still read "Loading…".

<div class="code-path">src/components/ui/EmptyState.jsx · 14 lines</div>

```jsx start=1
import { Inbox } from 'lucide-react'

function EmptyState({ title, message, children }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-neutral-300 px-6 py-12 text-center">
      <Inbox size={32} className="text-neutral-400" aria-hidden="true" />
      <h3 className="mt-3 text-base font-semibold text-neutral-900">{title}</h3>
      {message && <p className="mt-1 max-w-sm text-sm text-neutral-500">{message}</p>}
      {children && <div className="mt-4">{children}</div>}
    </div>
  )
}

export default EmptyState
```

`children` lets each page put its own button inside (e.g. "Clear filters").

## components/ui/Pagination.jsx

<div class="code-path">src/components/ui/Pagination.jsx · 58 lines</div>

```jsx start=1
import { ChevronLeft, ChevronRight } from 'lucide-react'

const buttonClasses =
  'flex h-10 min-w-10 items-center justify-center rounded-lg border px-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-40'

// Previous / 1 2 3 / Next. Shows nothing when there is only one page.
function Pagination({ currentPage, totalPages, onPageChange }) {
  if (totalPages <= 1) return null

  // [1, 2, ..., totalPages]
  const pageNumbers = Array.from({ length: totalPages }, (_, index) => index + 1)

  return (
    <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2">
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage === 1}
        className={`${buttonClasses} border-neutral-200 bg-white hover:bg-neutral-100`}
      >
        <ChevronLeft size={16} aria-hidden="true" />
        <span className="ml-1 hidden sm:inline">Previous</span>
        <span className="sr-only sm:hidden">Previous page</span>
      </button>

      {pageNumbers.map((pageNumber) => {
        const isCurrent = pageNumber === currentPage
        return (
          <button
            key={pageNumber}
            type="button"
            onClick={() => onPageChange(pageNumber)}
            aria-current={isCurrent ? 'page' : undefined}
            aria-label={`Page ${pageNumber}`}
            className={`${buttonClasses} ${
              isCurrent ? 'border-black bg-black text-white' : 'border-neutral-200 bg-white hover:bg-neutral-100'
            }`}
          >
            {pageNumber}
          </button>
        )
      })}

      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage === totalPages}
        className={`${buttonClasses} border-neutral-200 bg-white hover:bg-neutral-100`}
      >
        <span className="mr-1 hidden sm:inline">Next</span>
        <span className="sr-only sm:hidden">Next page</span>
        <ChevronRight size={16} aria-hidden="true" />
      </button>
    </nav>
  )
}

export default Pagination
```

- Line 8: one page → show nothing (`return null` renders nothing).
- Line 11: `Array.from({ length: 3 }, (_, index) => index + 1)` builds `[1, 2, 3]`. `_` is a name for a parameter we don't use.
- Lines 18 and 47: Previous is disabled on page 1, Next on the last page.
- Line 33: `aria-current="page"` tells screen readers which page is current.
- Lines 22–23: on phones the word "Previous" is hidden to save space, but a hidden text keeps the button understandable for screen readers.
