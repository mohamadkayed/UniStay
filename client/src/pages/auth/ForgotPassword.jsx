import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Info, KeyRound } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { forgotPassword } from '../../services/authService'
import { isValidEmail } from '../../utils/validators'
import CenteredAuthLayout from './CenteredAuthLayout'
import { t } from '../../utils/i18n'

const SUCCESS_MESSAGE = t('If an account exists for this email, we sent a reset link.')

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

    // Validate in the browser first: no request is sent for a bad email
    if (!isValidEmail(email.trim())) {
      setEmailError(t('Enter a valid email'))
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
        setErrorMessage(t('Could not send the reset link right now. Please try again later.'))
      } else {
        setSuccessMessage(SUCCESS_MESSAGE)
      }
    } finally {
      setIsLoading(false)
    }
  }

  // Passed to the layout and shown at the top right of the page
  const loginLink = (
    <p className="text-sm text-neutral-600">
     {t('Remembered it? ')}
      <Link to="/login" className="font-semibold text-black hover:underline">{t('Log in')}</Link>
    </p>
  )

  return (
    <CenteredAuthLayout headerAction={loginLink} isCentered={false}>
      <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-neutral-100">
        <KeyRound size={36} strokeWidth={1.8} aria-hidden="true" />
      </span>

      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{t('Step 1 of 2')}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Forgot your password?')}</h1>
        <p className="mt-3 text-neutral-600">{t('Enter the email you signed up with and we\'ll send you a link to reset it.')}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}

        <Input id="email" label={t('Email')} type="email" autoComplete="email"
          value={email} onChange={(event) => setEmail(event.target.value)} error={emailError} />

        <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
          {isLoading ? t('Sending...') : t('Send reset link')}
        </Button>
      </form>

      <p className={[
        'flex',              // Flexbox layout
        'items-start',       // Align the children to the top
        'gap-3',             // Space between the children: 0.75rem
        'rounded-lg',        // Rounded corners
        'bg-neutral-50',     // Very light gray background
        'px-4',              // Space inside, left and right: 1rem
        'py-3',              // Space inside, top and bottom: 0.75rem
        'text-sm',           // Small text
        'text-neutral-700',  // Dark gray text
      ].join(' ')}>
        <Info size={18} className="mt-0.5 shrink-0 text-neutral-500" aria-hidden="true" />
       {t('The link is valid for 1 hour. For your security, we won\'t say whether this email has an account.')}
      </p>

      <Link to="/login" className="flex items-center gap-2 self-center text-sm font-semibold hover:underline">
        <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />
       {t('Back to log in')}
      </Link>
    </CenteredAuthLayout>
  )
}

export default ForgotPassword
