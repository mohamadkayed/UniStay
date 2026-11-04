# 6.5 Screen 05a — Forgot password

**URL:** `/forgot-password` · **Layout:** `CenteredAuthLayout` (left-aligned) · **Who:** everyone

The user types their email and receives a reset link (step 1 of 2). The page **never says whether the email has an account**.

## Files used

| File | Job |
|---|---|
| `pages/auth/ForgotPassword.jsx` | The form, the request and the messages. |
| `pages/auth/CenteredAuthLayout.jsx` | Logo, card, footer; here with a "Remembered it? Log in" link in the header. |
| `services/authService.js` | `forgotPassword(email)`. |
| `utils/validators.js` | `isValidEmail`. |

## Main user action: asking for a reset link

1. The user types an email → `setEmail` (line 73).
2. Clicks **Send reset link** → **`ForgotPassword.jsx` → `handleSubmit`** (line 20).
3. Lines 25–28: invalid email → "Enter a valid email" under the field, stop.
4. Line 31: loading on ("Sending...").
5. Line 33: **`authService.forgotPassword(email)`** → **`api.js`** → `POST /api/auth/forgot-password`.
6. Success → line 34: the fixed message "If an account exists for this email, we sent a reset link."
7. The server says "not found" (404) or any other 4xx → line 42: **the same success message**.
8. The server cannot be reached or crashed (status 500+) → line 40: a red error Alert.
9. The user opens the email and clicks the link → `/reset-password/:token` (Section 6.6).

## Important code

<div class="code-path">src/pages/auth/ForgotPassword.jsx · lines 11–54</div>

```jsx start=11
const SUCCESS_MESSAGE = 'If an account exists for this email, we sent a reset link.'

function ForgotPassword() {
  const [email, setEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    if (!isValidEmail(email.trim())) {
      setEmailError('Enter a valid email')
      return
    }
    setEmailError('')

    setIsLoading(true)
    try {
      await forgotPassword(email.trim())
      setSuccessMessage(SUCCESS_MESSAGE)
    } catch (error) {
      // We show the same message whether the email has an account or not (even if the server says "not found").
      // Otherwise anyone could type emails here to find out who is registered on UniStay.
      // We only show an error when the server could not be reached or crashed, because that says nothing about the account.
      if (!error.response || error.response.status >= 500) {
        setErrorMessage('Could not send the reset link right now. Please try again later.')
      } else {
        setSuccessMessage(SUCCESS_MESSAGE)
      }
    } finally {
      setIsLoading(false)
    }
  }

  const loginLink = (
    <p className="text-sm text-neutral-600">
      Remembered it?{' '}
      <Link to="/login" className="font-semibold text-black hover:underline">Log in</Link>
    </p>
  )
```

- Line 11: the success text is a constant because it is used in two places (lines 34 and 42).
- Lines 22–23: clear the old messages at every submit.
- Lines 35–43 — **the security decision**:
  - If the page said "No account with this email", anybody could type emails here and discover **who is registered on UniStay** (this is called *user enumeration*).
  - So any answer from the server (success or "not found") shows the same message.
  - The only real error is when the request never reached the server (`!error.response`) or the server crashed (`status >= 500`): that tells the user to try again later and reveals nothing about any account.
- Lines 49–54: the header link is built as a JSX value and passed to the layout as the `headerAction` prop (line 57 of the file).

<div class="code-path">src/pages/auth/ForgotPassword.jsx · lines 56–90</div>

```jsx start=56
  return (
    <CenteredAuthLayout headerAction={loginLink} isCentered={false}>
      <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-neutral-100">
        <KeyRound size={36} strokeWidth={1.8} aria-hidden="true" />
      </span>

      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Step 1 of 2</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Forgot your password?</h1>
        <p className="mt-3 text-neutral-600">Enter the email you signed up with and we&apos;ll send you a link to reset it.</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}

        <Input id="email" label="Email" type="email" autoComplete="email"
          value={email} onChange={(event) => setEmail(event.target.value)} error={emailError} />

        <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
          {isLoading ? 'Sending...' : 'Send reset link'}
        </Button>
      </form>

      <p className="flex items-start gap-3 rounded-lg bg-neutral-50 px-4 py-3 text-sm text-neutral-700">
        <Info size={18} className="mt-0.5 shrink-0 text-neutral-500" aria-hidden="true" />
        The link is valid for 30 minutes. For your security, we won&apos;t say whether this email has an account.
      </p>

      <Link to="/login" className="flex items-center gap-2 self-center text-sm font-semibold hover:underline">
        <ArrowLeft size={16} aria-hidden="true" />
        Back to log in
      </Link>
    </CenteredAuthLayout>
  )
```

- Line 57: `isCentered={false}` — this screen's storyboard aligns the content to the left.
- Lines 69–70: success and error Alerts above the field.
- Lines 80–83: the info box repeats the security idea for the user.

## States handled

| State | Code | What the user sees |
|---|---|---|
| Invalid email | `emailError` | Error under the field. |
| Loading | `isLoading` | "Sending..." + spinner. |
| Success or unknown email | `successMessage` | The same green message in both cases. |
| Server offline / crashed | `errorMessage` | "Could not send the reset link right now…" |
