# 6.6 Screen 05b — Reset password

**URL:** `/reset-password/:token` · **Layout:** `CenteredAuthLayout` (left-aligned) · **Who:** everyone with a link

The user opens the link from the email, chooses a new password (step 2 of 2), sees the rules ticked live while typing, and is sent to login two seconds after success.

## Files used

| File | Job |
|---|---|
| `pages/auth/ResetPassword.jsx` | The form, the request, the 2-second redirect. |
| `components/common/PasswordRules.jsx` | Live checklist: 8 characters, one letter, one number, passwords match. |
| `utils/validators.js` | `getPasswordChecks` (checklist) and `getPasswordError` (error message). |
| `services/authService.js` | `resetPassword(token, password)`. |
| `pages/auth/CenteredAuthLayout.jsx` | Page frame. |

## Main user action: setting a new password

1. The browser opens `/reset-password/abc123`; **line 14** `useParams()` gives the token.
2. While the user types, `setPassword` / `setConfirmPassword` update state, and **`PasswordRules`** re-checks the rules on every render (ticks turn black).
3. Clicks **Reset password** → **`handleSubmit`** (line 32).
4. Lines 37–43: the same rules as Register (`getPasswordError`), plus "confirm" must match. Errors → shown under the fields, stop.
5. Line 47: **`authService.resetPassword(token, password)`** → `POST /api/auth/reset-password/abc123` with `{ password }`.
6. Success → line 48: `setIsSuccess(true)` → green Alert "Your password was changed. Taking you to log in..." and the button becomes disabled (line 98).
7. The effect on lines 26–30 sees `isSuccess` became true → after **2000 ms** → `navigate('/login')`.
8. Failure with an answer from the server (400/404: expired or used link) → lines 51–52: red Alert **plus** a "Request a new reset link" link to `/forgot-password`.
9. Failure without an answer (offline) → only the red Alert "Could not reach the server…".

## Important code

<div class="code-path">src/pages/auth/ResetPassword.jsx · lines 13–56</div>

```jsx start=13
function ResetPassword() {
  const { token } = useParams()
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isLinkError, setIsLinkError] = useState(false)
  const [isSuccess, setIsSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // After a successful reset, wait 2 seconds so the user can read the message, then go to login
  useEffect(() => {
    if (!isSuccess) return
    const timerId = setTimeout(() => navigate('/login'), 2000)
    return () => clearTimeout(timerId)
  }, [isSuccess, navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setIsLinkError(false)

    const formErrors = {}
    const passwordError = getPasswordError(password)
    if (passwordError) formErrors.password = passwordError
    if (!confirmPassword) formErrors.confirmPassword = 'Please confirm your password'
    else if (confirmPassword !== password) formErrors.confirmPassword = 'Passwords do not match'
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      await resetPassword(token, password)
      setIsSuccess(true)
    } catch (error) {
      // The server answered (e.g. 400/404): the link itself is the problem, so offer a new one
      setIsLinkError(Boolean(error.response) && error.response.status < 500)
      setErrorMessage(getErrorMessage(error, 'This reset link is invalid or has expired.'))
    } finally {
      setIsLoading(false)
    }
  }
```

- Lines 26–30: a timer inside an effect. The effect only does something when `isSuccess` is true. The **cleanup** (`clearTimeout`) cancels the timer if the user leaves the page before the 2 seconds end, so we never navigate from a page that is gone.
- Line 30: `navigate` is in the dependency list because the effect uses it (it never changes, so this does not re-run the effect).
- Line 51: `Boolean(error.response) && error.response.status < 500` is `true` only when the server answered with a "client" error, i.e. the link itself is bad.

<div class="code-path">src/pages/auth/ResetPassword.jsx · lines 77–101</div>

```jsx start=77
      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {isSuccess && <Alert type="success">Your password was changed. Taking you to log in...</Alert>}
        {errorMessage && (
          <Alert type="error">
            <p>{errorMessage}</p>
            {isLinkError && (
              <Link to="/forgot-password" className="mt-2 inline-block font-semibold underline">
                Request a new reset link
              </Link>
            )}
          </Alert>
        )}

        <Input id="password" label="New password" type="password" autoComplete="new-password"
          value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
        <Input id="confirmPassword" label="Confirm new password" type="password" autoComplete="new-password"
          value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)}
          error={errors.confirmPassword} />

        <PasswordRules password={password} confirmPassword={confirmPassword} />

        <Button type="submit" isLoading={isLoading} disabled={isSuccess} size="lg" className="w-full">
          {isLoading ? 'Saving...' : 'Reset password'}
        </Button>
      </form>
```

- Lines 79–88: the error Alert can contain a link; `children` of `Alert` can be any JSX.
- Line 96: `PasswordRules` receives both passwords as props and re-renders every time they change.
- Line 98: disabled after success so the form cannot be sent twice.

### PasswordRules.jsx

<div class="code-path">src/components/common/PasswordRules.jsx · 33 lines</div>

```jsx start=1
import { Check } from 'lucide-react'
import { getPasswordChecks } from '../../utils/validators'

// Live checklist of the password rules. A rule turns black with a check mark when it is met.
function PasswordRules({ password, confirmPassword }) {
  const checks = getPasswordChecks(password)
  const rules = [
    { label: 'At least 8 characters', isMet: checks.hasMinLength },
    { label: 'One letter', isMet: checks.hasLetter },
    { label: 'One number', isMet: checks.hasNumber },
    { label: 'Passwords match', isMet: confirmPassword !== '' && confirmPassword === password },
  ]

  return (
    <ul className="grid gap-3 rounded-lg bg-neutral-50 px-4 py-4 text-sm font-medium sm:grid-cols-2">
      {rules.map((rule) => (
        <li key={rule.label} className={`flex items-center gap-2 ${rule.isMet ? 'text-black' : 'text-neutral-500'}`}>
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
              rule.isMet ? 'bg-black text-white' : 'border-2 border-neutral-300'
            }`}
          >
            {rule.isMet && <Check size={12} strokeWidth={3.5} aria-hidden="true" />}
          </span>
          {rule.label}
          <span className="sr-only">{rule.isMet ? '(done)' : '(not yet)'}</span>
        </li>
      ))}
    </ul>
  )
}

export default PasswordRules
```

- Line 6: the same function `getPasswordChecks` used by `getPasswordError`, so the checklist and the error messages always agree.
- Line 11: "Passwords match" is only ticked when the confirm field is not empty.
- Lines 17–23: the style changes with `isMet` (black text and a check icon).
- Line 26: screen readers hear "(done)" or "(not yet)", because colors alone are not enough.

## States handled

| State | Code | What the user sees |
|---|---|---|
| Rules while typing | `PasswordRules` | Each rule ticks live. |
| Field errors | `errors` | Under the fields. |
| Loading | `isLoading` | "Saving..." + spinner. |
| Success | `isSuccess` + effect | Green Alert, then the login page after 2 seconds. |
| Bad / expired link | `isLinkError` | Red Alert + "Request a new reset link". |
| Offline | `errorMessage` | Red Alert "Could not reach the server…". |
