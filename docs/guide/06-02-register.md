# 6.2 Screen 02 — Register

**URL:** `/register` (and `/register?role=owner`) · **Layout:** its own split screen (no navbar) · **Who:** visitors only (`GuestRoute`)

A student or an owner creates an account. After success, the app goes to the "check your inbox" screen.

## Files used

| File | Job |
|---|---|
| `pages/auth/Register.jsx` | The page: form state, submit, layout. |
| `pages/auth/RoleToggle.jsx` | The two cards "Student" / "Property owner" (radio buttons). |
| `pages/auth/GenderPicker.jsx` | "Male" / "Female" radio buttons styled as buttons. |
| `pages/auth/validateRegister.js` | All the form rules; returns an object of error messages. |
| `pages/auth/AuthSidePanel.jsx` | The dark "Why UniStay" panel on the right (large screens only). |
| `utils/validators.js` | `isValidEmail`, `isValidLebanesePhone`, `getPasswordError`. |
| `services/authService.js` | `register(...)`. |
| `utils/getErrorMessage.js` | Turns a failed request into a message. |
| `components/common/GuestRoute.jsx` | Sends logged-in users to their dashboard. |

## Main user action: creating an account

The user fills the form and clicks **Create account**.

1. **`Register.jsx` → `handleChange`** (line 36) runs on every key press or click and updates the right field in the `form` object.
2. **`Register.jsx` → `handleSubmit`** (line 41) runs when the form is submitted.
3. Line 42: `event.preventDefault()` — no page reload.
4. Line 46: spaces are removed from the phone: `"71 234 567"` → `"71234567"`.
5. Line 47: **`validateRegister.js` → `validateRegister(form)`** checks every field and returns e.g. `{ email: 'Enter a valid email' }`.
6. Lines 48–49: the errors are saved (they appear under the fields); if there is at least one, stop here.
7. Line 51: `setIsLoading(true)` — the button shows a spinner and "Creating account..." and is disabled.
8. Line 54: **`authService.js` → `register({...})`** → **`api.js`** adds the base URL → `POST http://localhost:5000/api/auth/register` with `{ fullName, email, phone, password, role, gender }`.
9. Success → line 62: `navigate('/verify-email/sent?email=…')` → **`VerifyEmail.jsx`** (Section 6.3).
10. Failure → line 64: **`getErrorMessage`** picks the server's message (e.g. "Email already used") or "Could not reach the server…", shown in the red `Alert` (line 91).
11. Line 66: `finally` always turns loading off, success or failure.

## Important code

### Register.jsx — state and submit

<div class="code-path">src/pages/auth/Register.jsx · lines 16–68</div>

```jsx start=16
function Register() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  // /register?role=owner opens the form with "Property owner" selected
  const [role, setRole] = useState(searchParams.get('role') === ROLES.OWNER ? ROLES.OWNER : ROLES.STUDENT)
  const [form, setForm] = useState({
    fullName: '',
    gender: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
    acceptedTerms: false,
  })
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // One handler for all fields: the input's "name" says which field to update
  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    // Allow "71 234 567" but send "71234567"
    const phone = form.phone.replace(/\s/g, '')
    const formErrors = validateRegister({ ...form, phone })
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      const email = form.email.trim()
      await register({
        fullName: form.fullName.trim(),
        email,
        phone,
        password: form.password,
        role,
        gender: form.gender,
      })
      navigate(`/verify-email/sent?email=${encodeURIComponent(email)}`)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not create your account. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }
```

- Line 18: `useSearchParams()` reads the query part of the URL. It returns an array; we take the first item.
- Line 21: if the URL says `?role=owner`, start with `ROLES.OWNER`, otherwise `ROLES.STUDENT`.
- Lines 22–30: **one state object for the whole form** instead of seven `useState` calls.
- Lines 36–39: **one handler for every field.** Each input has a `name` equal to its key in `form` (`name="email"`). `event.target` is the input that changed. For a checkbox we need `checked` (true/false), for others `value`. `[name]` sets the key whose name is in the variable. `{ ...form, … }` copies the old form and replaces one field (state must be replaced, not changed in place).
- Line 49: `Object.keys(formErrors).length > 0` → "the errors object is not empty".
- Line 53: `trim()` removes spaces at the start and end of the email.
- Line 62: `encodeURIComponent` makes the email safe inside a URL (`@` becomes `%40`).
- Lines 52–67: `try / catch / finally` with `await`: the standard way to handle a request that can fail.

### Register.jsx — the form

<div class="code-path">src/pages/auth/Register.jsx · lines 90–130</div>

```jsx start=90
          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {errorMessage && <Alert type="error">{errorMessage}</Alert>}

            <RoleToggle role={role} onChange={setRole} />

            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="fullName" name="fullName" label="Full name" autoComplete="name"
                value={form.fullName} onChange={handleChange} error={errors.fullName} />
              <GenderPicker gender={form.gender} onChange={handleChange} error={errors.gender} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="email" name="email" label="Email" type="email" autoComplete="email"
                value={form.email} onChange={handleChange} error={errors.email} />
              <Input id="phone" name="phone" label="Phone" type="tel" prefix="+961" placeholder="71 234 567"
                autoComplete="tel-national" value={form.phone} onChange={handleChange} error={errors.phone} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="password" name="password" label="Password" type="password" autoComplete="new-password"
                value={form.password} onChange={handleChange} error={errors.password} />
              <Input id="confirmPassword" name="confirmPassword" label="Confirm password" type="password"
                autoComplete="new-password" value={form.confirmPassword} onChange={handleChange}
                error={errors.confirmPassword} />
            </div>

            <div>
              <label className="flex items-start gap-3 text-sm text-neutral-600">
                <input type="checkbox" name="acceptedTerms" checked={form.acceptedTerms} onChange={handleChange}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-black" />
                I agree to UniStay&apos;s Terms of use and Privacy policy.
              </label>
              {errors.acceptedTerms && <p className="mt-1.5 text-sm text-red-600">{errors.acceptedTerms}</p>}
            </div>

            <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
              {isLoading ? 'Creating account...' : 'Create account'}
              {!isLoading && <ArrowRight size={18} aria-hidden="true" />}
            </Button>
            <p className="text-center text-sm text-neutral-500">We&apos;ll email you a link to verify your account.</p>
          </form>
```

- Line 91: the general error `Alert` appears only when there is a message.
- Line 93: `RoleToggle` gets the current role and the function to change it (**props**).
- Lines 96–97: every `Input` gets `id`, `name`, `label`, `value`, `onChange` and its own `error`.
- Line 104: `prefix="+961"` shows the country code inside the phone field; the user types only 8 digits.
- Lines 109–113: `autoComplete="new-password"` tells password managers to suggest a new password.
- Lines 118–119: the terms checkbox is controlled with `checked`, not `value`.
- Lines 125–128: the main button with `isLoading` and `size="lg"`; the arrow icon is hidden while loading.

### validateRegister.js

<div class="code-path">src/pages/auth/validateRegister.js · 25 lines</div>

```jsx start=1
import { isValidEmail, isValidLebanesePhone, getPasswordError } from '../../utils/validators'

// Returns an object like { email: 'Enter a valid email' }. Empty object = no errors.
export function validateRegister(form) {
  const errors = {}

  if (form.fullName.trim().length < 3) errors.fullName = 'Enter your full name'

  if (!form.gender) errors.gender = 'Please choose your gender'

  if (!form.email.trim()) errors.email = 'Email is required'
  else if (!isValidEmail(form.email.trim())) errors.email = 'Enter a valid email'

  if (!isValidLebanesePhone(form.phone)) errors.phone = 'Enter an 8-digit Lebanese number'

  const passwordError = getPasswordError(form.password)
  if (passwordError) errors.password = passwordError

  if (!form.confirmPassword) errors.confirmPassword = 'Please confirm your password'
  else if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match'

  if (!form.acceptedTerms) errors.acceptedTerms = 'You must accept the terms to continue'

  return errors
}
```

- Line 5: start with an empty object; every broken rule adds a key.
- Line 7: a full name needs at least 3 characters.
- Lines 11–12: `else if` — first check "is it empty?", then "is it valid?", so the user gets the most useful message.
- Lines 16–17: the password rules live in `validators.js`, shared with the reset password page.
- Line 20: confirm password must be equal to password.
- The file is separate from `Register.jsx` to keep the page short and to keep "rules" apart from "screen".

### RoleToggle.jsx

<div class="code-path">src/pages/auth/RoleToggle.jsx · 46 lines</div>

```jsx start=1
import { GraduationCap, House } from 'lucide-react'
import { ROLES } from '../../utils/constants'

const roleOptions = [
  { value: ROLES.STUDENT, label: 'Student', description: 'Find and compare homes', Icon: GraduationCap },
  { value: ROLES.OWNER, label: 'Property owner', description: 'List and manage rooms', Icon: House },
]

function RoleToggle({ role, onChange }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-neutral-900">I am a</legend>
      <div className="grid grid-cols-2 gap-3">
        {roleOptions.map((option) => {
          const isSelected = role === option.value
          return (
            <label
              key={option.value}
              className={`relative flex cursor-pointer flex-col gap-3 rounded-xl border-2 bg-white p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-black has-[:focus-visible]:ring-offset-2 ${
                isSelected ? 'border-black' : 'border-neutral-200 hover:border-neutral-300'
              }`}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                className="absolute right-4 top-4 h-4 w-4 accent-black"
              />
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-neutral-100">
                <option.Icon size={22} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold sm:text-base">{option.label}</span>
                <span className="block text-xs text-neutral-500 sm:text-sm">{option.description}</span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default RoleToggle
```

- Lines 4–7: the two options as data, with their icon components.
- Line 11: `<fieldset>` + `<legend>` group radio buttons under one title ("I am a") for screen readers.
- Lines 23–30: a real `<input type="radio">` inside each card, so keyboard and screen readers work. All radios share `name="role"`, so only one can be selected.
- Line 28: clicking calls `onChange(option.value)`, which is `setRole` from the parent.
- Line 19: `has-[:focus-visible]:ring-2` draws a ring around the whole card when its radio has keyboard focus.

### GenderPicker.jsx

<div class="code-path">src/pages/auth/GenderPicker.jsx · 35 lines</div>

```jsx start=1
import { GENDERS } from '../../utils/constants'

function GenderPicker({ gender, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-neutral-900">Gender</legend>
      <div className="grid grid-cols-2 gap-2">
        {GENDERS.map((option) => {
          const isSelected = gender === option.value
          return (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-black ${
                isSelected ? 'border-black bg-black text-white' : 'border-neutral-300 bg-white hover:bg-neutral-100'
              } ${error && !isSelected ? 'border-red-500' : ''}`}
            >
              <input
                type="radio"
                name="gender"
                value={option.value}
                checked={isSelected}
                onChange={onChange}
                className="sr-only"
              />
              {option.label}
            </label>
          )
        })}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </fieldset>
  )
}

export default GenderPicker
```

Same idea as `RoleToggle`, but the radio is hidden with `sr-only` (still usable by keyboard and screen readers) and the label looks like a button. Line 22 passes `onChange` straight to the radio, so `Register.handleChange` receives `name="gender"` and the value.

### AuthSidePanel.jsx

<div class="code-path">src/pages/auth/AuthSidePanel.jsx · lines 10–34</div>

```jsx start=10
// Dark "Why UniStay" panel shown next to the auth forms on large screens
function AuthSidePanel() {
  return (
    <aside className="relative hidden flex-col justify-center gap-10 overflow-hidden rounded-2xl bg-black p-12 text-white lg:flex">
      <img src={markWhite} alt="" className="absolute -right-24 -top-24 w-96 opacity-[0.07]" />

      <div className="relative">
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-400">Why UniStay</p>
        <h2 className="mt-3 max-w-md text-4xl font-extrabold tracking-tight">Your next chapter starts here.</h2>
      </div>

      <div className="relative max-w-lg rounded-xl bg-white p-3">
        <img src={heroImage} alt="Bright furnished student room" className="h-80 w-full rounded-lg object-cover" />
      </div>

      <ul className="relative space-y-4">
        {benefits.map((benefit) => (
          <li key={benefit} className="flex items-center gap-3 font-semibold">
            <span className="h-2.5 w-2.5 shrink-0 rotate-45 bg-neutral-200" aria-hidden="true" />
            {benefit}
          </li>
        ))}
      </ul>
    </aside>
  )
```

- Line 13: `hidden … lg:flex` — the panel only exists on large screens; phones see only the form.
- Line 14: the white UniStay mark, huge and almost invisible (`opacity-[0.07]`), as decoration. `alt=""` tells screen readers to skip it.

## States handled

| State | Code | What the user sees |
|---|---|---|
| Field errors | `errors` + `validateRegister` | Red text under each wrong field. |
| Loading | `isLoading` | Button "Creating account..." with a spinner, disabled. |
| Server error / offline | `errorMessage` | Red `Alert` at the top of the form. |
| Success | `navigate(...)` | The "Check your inbox" screen with the email. |
| Already logged in | `GuestRoute` | Sent to their dashboard. |
