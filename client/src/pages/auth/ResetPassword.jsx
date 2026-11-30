import { useEffect, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, LockKeyhole } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import PasswordRules from '../../components/common/PasswordRules'
import { resetPassword } from '../../services/authService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { getPasswordError } from '../../utils/validators'
import CenteredAuthLayout from './CenteredAuthLayout'
import { t } from '../../utils/i18n'

function ResetPassword() {
  const { token } = useParams() // the secret token from the link in the email
  const navigate = useNavigate()

  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isLinkError, setIsLinkError] = useState(false) // true = the link is bad, offer a new one
  const [isSuccess, setIsSuccess] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  // After a successful reset, wait 2 seconds so the user can read the message, then go to login
  useEffect(() => {
    if (!isSuccess) return
    const timerId = setTimeout(() => navigate('/login'), 2000)
    // Cleanup: cancel the timer if the user leaves the page before it ends
    return () => clearTimeout(timerId)
  }, [isSuccess, navigate])

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setIsLinkError(false)

    // getPasswordError checks the password rules (length, letter, number...)
    const formErrors = {}
    const passwordError = getPasswordError(password)
    if (passwordError) formErrors.password = passwordError
    if (!confirmPassword) formErrors.confirmPassword = t('Please confirm your password')
    else if (confirmPassword !== password) formErrors.confirmPassword = t('Passwords do not match')
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      await resetPassword(token, password)
      setIsSuccess(true)
    } catch (error) {
      // The server answered (e.g. 400/404): the link itself is the problem, so offer a new one
      setIsLinkError(Boolean(error.response) && error.response.status < 500)
      setErrorMessage(getErrorMessage(error, t('This reset link is invalid or has expired.')))
    } finally {
      setIsLoading(false)
    }
  }

  const loginLink = (
    <p className="text-sm text-neutral-600">
     {t('Remembered it? ')}
      <Link to="/login" className="font-semibold text-black hover:underline">{t('Log in')}</Link>
    </p>
  )

  return (
    <CenteredAuthLayout headerAction={loginLink} isCentered={false}>
      <span className="flex h-20 w-20 items-center justify-center rounded-xl bg-neutral-100">
        <LockKeyhole size={36} strokeWidth={1.8} aria-hidden="true" />
      </span>

      <div>
        <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{t('Step 2 of 2')}</p>
        <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Set a new password')}</h1>
        <p className="mt-3 text-neutral-600">{t('Choose a new password for your UniStay account.')}</p>
      </div>

      <form onSubmit={handleSubmit} noValidate className="space-y-5">
        {isSuccess && <Alert type="success">{t('Your password was changed. Taking you to log in...')}</Alert>}
        {errorMessage && (
          <Alert type="error">
            <p>{errorMessage}</p>
            {isLinkError && (
              <Link to="/forgot-password" className="mt-2 inline-block font-semibold underline">
               {t('Request a new reset link')}
              </Link>
            )}
          </Alert>
        )}

        <Input id="password" label={t('New password')} type="password" autoComplete="new-password"
          value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
        <Input id="confirmPassword" label={t('Confirm new password')} type="password" autoComplete="new-password"
          value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)}
          error={errors.confirmPassword} />

        <PasswordRules password={password} confirmPassword={confirmPassword} />

        <Button type="submit" isLoading={isLoading} disabled={isSuccess} size="lg" className="w-full">
          {isLoading ? t('Saving...') : t('Reset password')}
        </Button>
      </form>

      <Link to="/login" className="flex items-center gap-2 self-center text-sm font-semibold hover:underline">
        <ArrowLeft size={16} aria-hidden="true" className="rtl:-scale-x-100" />
       {t('Back to log in')}
      </Link>
    </CenteredAuthLayout>
  )
}

export default ResetPassword
