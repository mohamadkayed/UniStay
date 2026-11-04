# 6.3 Screen 03 — Email verification

**URLs:** `/verify-email/sent?email=…` and `/verify-email/:token` · **Layout:** `CenteredAuthLayout` · **Who:** everyone

Two situations share one component:

1. **Just registered** (`/verify-email/sent?email=…`): "Check your inbox", with a **Resend email** button that waits 60 seconds between clicks.
2. **Clicked the link in the email** (`/verify-email/abc123`): the page sends the token to the server and shows **loading**, then **Email verified** or **Link invalid or expired**.

## Files used

| File | Job |
|---|---|
| `pages/auth/VerifyEmail.jsx` | Decides which situation it is and shows the right content. |
| `pages/auth/ResendEmail.jsx` | The "Resend email" button with its 60-second countdown (and an email field if the email is unknown). |
| `pages/auth/VerifySteps.jsx` | The 3-step progress bar: Account created → Verify email → Log in. |
| `pages/auth/CenteredAuthLayout.jsx` | Logo on top, one white card in the middle, small footer (also used by forgot/reset password). |
| `services/authService.js` | `verifyEmail(token)`, `resendVerification(email)`. |

## Main user action 1: opening the link from the email

1. The user clicks the link in the email → the browser opens `/verify-email/abc123`.
2. **`AppRoutes.jsx`** matches `/verify-email/:token` → **`VerifyEmail`**.
3. **`VerifyEmail.jsx` line 23**: `useParams()` gives `{ token: 'abc123' }`.
4. Line 27: `status` starts as `'loading'` → lines 76–81 show the spinner.
5. Lines 32–39: the effect runs after the first render. Because there is a token and no request was sent yet, it calls **`authService.verifyEmail(token)`** → **`api.js`** → `GET /api/auth/verify-email/abc123`.
6. The server answers OK → line 37: `setStatus('success')` → lines 83–99: "Email verified" + "Go to login".
7. The server answers with an error (expired, already used, unknown) → line 38: `setStatus('error')` → lines 101–110: "Link invalid or expired" + `ResendEmail` with an email field.

## Main user action 2: resending the email

1. On "Check your inbox", the user clicks **Resend email** → **`ResendEmail.jsx` → `handleResend`** (line 28).
2. Line 29: use the email from the URL, or the one typed in the field.
3. Lines 30–33: invalid email → error under the field, stop.
4. Line 37: loading on; line 40: **`authService.resendVerification(email)`** → `POST /api/auth/resend-verification`.
5. Success → line 41: green Alert; line 42: `setSecondsLeft(60)` starts the countdown.
6. The effect on lines 22–26 runs every time `secondsLeft` changes: it waits one second and subtracts 1, until 0.
7. While `secondsLeft > 0`, the button is disabled and reads "Resend again in 59s" (lines 60–62).

## Important code

### VerifyEmail.jsx

<div class="code-path">src/pages/auth/VerifyEmail.jsx · lines 1–71</div>

```jsx start=1
import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, CircleCheck, Mail, TriangleAlert } from 'lucide-react'
import Loader from '../../components/ui/Loader'
import { verifyEmail } from '../../services/authService'
import CenteredAuthLayout from './CenteredAuthLayout'
import ResendEmail from './ResendEmail'
import VerifySteps from './VerifySteps'

// Big round icon at the top of the card
function StatusIcon({ Icon }) {
  return (
    <span className="flex h-24 w-24 items-center justify-center rounded-full bg-neutral-100">
      <Icon size={44} strokeWidth={1.8} aria-hidden="true" />
    </span>
  )
}

// Handles two routes:
//   /verify-email/sent?email=..  → "Check your inbox"
//   /verify-email/:token         → verifies the link (loading / success / error)
function VerifyEmail() {
  const { token } = useParams()
  const [searchParams] = useSearchParams()
  const email = searchParams.get('email')

  const [status, setStatus] = useState('loading')
  // React runs effects twice in development. A link can only be used once,
  // so this flag makes sure we send the verify request only one time.
  const hasRequested = useRef(false)

  useEffect(() => {
    if (!token || hasRequested.current) return
    hasRequested.current = true

    verifyEmail(token)
      .then(() => setStatus('success'))
      .catch(() => setStatus('error'))
  }, [token])

  // 1. Just registered: no token in the URL
  if (!token) {
    return (
      <CenteredAuthLayout>
        <StatusIcon Icon={Mail} />
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Check your inbox</h1>
          <p className="mt-3 text-neutral-600">
            We sent a verification link to
            <br />
            <strong className="font-semibold text-black">{email || 'your email address'}</strong>
          </p>
        </div>

        <VerifySteps currentStep={2} />

        <p className="w-full rounded-lg bg-neutral-50 px-4 py-3 text-left text-sm text-neutral-700">
          <strong className="text-black">Waiting for verification.</strong> Click the link in the email, then log in.
        </p>

        <ResendEmail email={email} />
        <Link to="/register" className="text-sm font-medium hover:underline">
          Use a different email
        </Link>

        <p className="w-full border-t border-neutral-100 pt-5 text-sm text-neutral-500">
          Didn&apos;t get it? Check your spam or promotions folder. You can resend once every 60 seconds.
        </p>
      </CenteredAuthLayout>
    )
  }
```

- Lines 11–17: `StatusIcon` is a tiny component used three times (mail, check, warning). It is defined in the same file because only this page uses it.
- Line 24–25: the email comes from `?email=…`, written there by Register.
- Line 30: **`useRef`** keeps a value between renders **without** causing a new render. Here it remembers "we already sent the request".
- Why it is needed: in development, `StrictMode` runs every effect **twice**. A verification link works only once, so the second request would fail and could show "Link invalid". `hasRequested.current = true` (line 34) makes the second run stop at line 33.
- Line 33: `if (!token …) return` — on `/verify-email/sent` there is no token, so the effect does nothing.
- Lines 36–38: `.then` / `.catch` instead of `async/await` — both work with Promises.
- Lines 42–71: **early return**: if there is no token, return the "Check your inbox" screen and stop; the code below is only for the token case.
- Line 51: `email || 'your email address'` — a fallback text if the URL has no email.
- Line 61: `ResendEmail` gets the email as a prop.

<div class="code-path">src/pages/auth/VerifyEmail.jsx · lines 73–112</div>

```jsx start=73
  // 2. Opened the link from the email
  return (
    <CenteredAuthLayout>
      {status === 'loading' && (
        <div className="py-10">
          <Loader size={36} label="Verifying your email" />
          <p className="mt-4 text-neutral-600">Verifying your email...</p>
        </div>
      )}

      {status === 'success' && (
        <>
          <StatusIcon Icon={CircleCheck} />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Email verified</h1>
            <p className="mt-3 text-neutral-600">Your account is ready. You can log in now.</p>
          </div>
          <VerifySteps currentStep={3} />
          <Link
            to="/login"
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-black px-5 py-3.5 text-base font-semibold text-white hover:bg-neutral-800"
          >
            Go to login
            <ArrowRight size={18} aria-hidden="true" />
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <StatusIcon Icon={TriangleAlert} />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Link invalid or expired</h1>
            <p className="mt-3 text-neutral-600">This link doesn&apos;t work anymore. Enter your email and we&apos;ll send you a new one.</p>
          </div>
          <ResendEmail />
        </>
      )}
    </CenteredAuthLayout>
  )
```

- Lines 76, 83, 101: three blocks, each shown only when `status` has that value (`&&` rendering).
- Line 108: here `ResendEmail` gets **no** email (the token page does not know it), so it shows an email field.

### ResendEmail.jsx

<div class="code-path">src/pages/auth/ResendEmail.jsx · 68 lines</div>

```jsx start=1
import { useEffect, useState } from 'react'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { resendVerification } from '../../services/authService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { isValidEmail } from '../../utils/validators'

const COOLDOWN_SECONDS = 60

// "Resend email" button with a 60-second wait. If we don't know the email, ask for it.
function ResendEmail({ email }) {
  const [typedEmail, setTypedEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(0)
  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Count down one second at a time until 0
  useEffect(() => {
    if (secondsLeft === 0) return
    const timerId = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
    return () => clearTimeout(timerId)
  }, [secondsLeft])

  const handleResend = async () => {
    const emailToSend = email || typedEmail.trim()
    if (!isValidEmail(emailToSend)) {
      setEmailError('Enter a valid email')
      return
    }
    setEmailError('')
    setSuccessMessage('')
    setErrorMessage('')
    setIsLoading(true)

    try {
      await resendVerification(emailToSend)
      setSuccessMessage('A new verification link is on its way.')
      setSecondsLeft(COOLDOWN_SECONDS)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not resend the email. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full space-y-4 text-left">
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      {!email && (
        <Input id="resendEmail" label="Your email" type="email" autoComplete="email"
          value={typedEmail} onChange={(event) => setTypedEmail(event.target.value)} error={emailError} />
      )}

      <Button onClick={handleResend} isLoading={isLoading} disabled={secondsLeft > 0} size="lg" className="w-full">
        {!isLoading && <RotateCw size={18} aria-hidden="true" />}
        {secondsLeft > 0 ? `Resend again in ${secondsLeft}s` : 'Resend email'}
      </Button>
    </div>
  )
}

export default ResendEmail
```

- Line 10: the 60 seconds as a named constant.
- Lines 22–26: the countdown. The **cleanup** function (`return () => clearTimeout(timerId)`) cancels the timer if the component disappears or before the next run, so timers never pile up.
- Line 29: `email || typedEmail.trim()` — the prop wins when it exists.
- Lines 55–58: the email field is shown only when no email was given.
- Line 60: the button is disabled while loading **or** while counting down.
- Line 62: a template literal puts the number into the text.
- Design choice: the countdown starts only after a **successful** resend; if it fails, the user can try again immediately.

### VerifySteps.jsx

<div class="code-path">src/pages/auth/VerifySteps.jsx · 39 lines</div>

```jsx start=1
import { Fragment } from 'react'
import { Check } from 'lucide-react'

const steps = ['Account created', 'Verify email', 'Log in']

// currentStep is 1, 2 or 3. Steps before it show a check mark.
function VerifySteps({ currentStep }) {
  return (
    <ol className="flex w-full items-start">
      {steps.map((step, index) => {
        const stepNumber = index + 1
        const isDone = stepNumber < currentStep
        const isCurrent = stepNumber === currentStep

        return (
          <Fragment key={step}>
            {index > 0 && (
              <li aria-hidden="true" className={`mt-4 h-0.5 flex-[0.6] ${isDone || isCurrent ? 'bg-black' : 'bg-neutral-200'}`} />
            )}
            <li className="flex flex-1 flex-col items-center gap-2" aria-current={isCurrent ? 'step' : undefined}>
              <span
                className={`flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold ${
                  isDone ? 'bg-black text-white' : isCurrent ? 'bg-neutral-200 ring-4 ring-neutral-100' : 'border-2 border-neutral-200 text-neutral-500'
                }`}
              >
                {isDone ? <Check size={16} strokeWidth={3} aria-label="Done" /> : stepNumber}
              </span>
              <span className={`text-xs font-medium sm:text-sm ${isDone || isCurrent ? 'text-black' : 'text-neutral-500'}`}>
                {step}
              </span>
            </li>
          </Fragment>
        )
      })}
    </ol>
  )
}

export default VerifySteps
```

- Line 4: the three step names.
- Lines 11–13: for each step, compute whether it is done (before the current one) or current.
- Line 16: `Fragment` with a `key` lets us return **two** `<li>` elements per step (the line and the circle) without an extra wrapper. The short form `<>` cannot take a `key`, so the long form is used.
- Lines 17–19: a connecting line before every step except the first.
- Line 20: `aria-current="step"` tells screen readers which step is current.

### CenteredAuthLayout.jsx

<div class="code-path">src/pages/auth/CenteredAuthLayout.jsx · 32 lines</div>

```jsx start=1
import { Link } from 'react-router-dom'
import logo from '../../assets/logo/unistay-logo-black.svg'

// Logo at the top, one white card in the middle, small footer.
// headerAction: optional content on the right of the header (e.g. a "Log in" link)
// isCentered: center the card content (verify email) or keep it left-aligned (forgot password)
function CenteredAuthLayout({ children, headerAction, isCentered = true }) {
  return (
    <div className="flex min-h-screen flex-col bg-neutral-50">
      <header className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-4 px-4 py-6 sm:px-6">
        <Link to="/" className="inline-block rounded-lg">
          <img src={logo} alt="UniStay home" className="h-8 w-auto" />
        </Link>
        {headerAction}
      </header>

      <main className="flex flex-1 justify-center px-4 pb-16 pt-4">
        <div
          className={`flex w-full max-w-lg flex-col gap-6 self-start rounded-xl border border-neutral-200 bg-white px-6 py-10 sm:px-10 ${
            isCentered ? 'items-center text-center' : ''
          }`}
        >
          {children}
        </div>
      </main>

      <footer className="pb-8 text-center text-sm text-neutral-500">© {new Date().getFullYear()} UniStay · Lebanon</footer>
    </div>
  )
}

export default CenteredAuthLayout
```

- Line 7: `children` is the card content; `headerAction` is optional content for the header's right side; `isCentered` defaults to `true`.
- Line 14: if `headerAction` is `undefined`, React renders nothing there.
- Line 20: the verify page centers its content; forgot/reset pass `isCentered={false}`.

## States handled

| State | Code | What the user sees |
|---|---|---|
| Loading (token) | `status === 'loading'` | Spinner + "Verifying your email..." |
| Success | `status === 'success'` | "Email verified", steps 1–2 done, "Go to login". |
| Error | `status === 'error'` | "Link invalid or expired" + resend with an email field. |
| Resend loading | `isLoading` in `ResendEmail` | Spinner on the button. |
| Resend success | `successMessage` + countdown | Green Alert, button "Resend again in Ns". |
| Resend error | `errorMessage` | Red Alert (e.g. "Could not reach the server…"). |
