import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { ArrowRight, GraduationCap, House, ShieldCheck } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import useAuth from '../../hooks/useAuth'
import { login } from '../../services/authService'
import { getReturnPath } from '../../utils/getReturnPath'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { isValidEmail } from '../../utils/validators'
import LanguageSwitch from '../../components/common/LanguageSwitch'
import logo from '../../assets/logo/unistay-logo-black.svg'
import LoginSidePanel from './LoginSidePanel'
import { t } from '../../utils/i18n'

// Small badges under the form: they only show who can log in here
const roleChips = [
  { label: t('Student'), Icon: GraduationCap },
  { label: t('Property owner'), Icon: House },
  { label: t('Admin'), Icon: ShieldCheck },
]

function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const auth = useAuth() // gives us auth.login() to save the user in AuthContext

  // Controlled inputs: each field has its own state
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({}) // field errors, shown under each input
  const [errorMessage, setErrorMessage] = useState('') // general error, shown in the Alert
  const [isNotVerified, setIsNotVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault() // stop the browser from reloading the page
    setErrorMessage('')
    setIsNotVerified(false)

    // Check the fields first, so we do not call the backend with bad data
    const formErrors = {}
    if (!isValidEmail(email.trim())) formErrors.email = t('Enter a valid email')
    if (!password) formErrors.password = t('Password is required')
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      const { token, user } = await login({ email: email.trim(), password })
      auth.login(token, user) // saves the token and the user
      // Back to the page that sent the user here (e.g. a dorm), otherwise their dashboard.
      // replace: true so the Back button does not return to the login page
      navigate(getReturnPath(location.state, user.role), { replace: true })
    } catch (error) {
      // The backend answers 403 + code EMAIL_NOT_VERIFIED when the account is not verified yet
      if (error.response?.data?.code === 'EMAIL_NOT_VERIFIED') setIsNotVerified(true)
      else setErrorMessage(getErrorMessage(error, t('Could not log you in. Please try again.')))
    } finally {
      // Runs after success or failure, so the button never stays disabled
      setIsLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen gap-5 bg-neutral-50 p-4 sm:p-5 lg:grid-cols-2">
      <section className="flex flex-col gap-10 py-4 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="rounded-lg">
            <img src={logo} alt={t('UniStay home')} className="h-8 w-auto" />
          </Link>
          <div className="flex flex-wrap items-center gap-3">
            <LanguageSwitch />
            <p className="text-sm text-neutral-600">
             {t('Don\'t have an account? ')}
              <Link to="/register" className="font-semibold text-black hover:underline">{t('Sign up')}</Link>
            </p>
          </div>
        </header>

        <div className="m-auto w-full max-w-md">
          <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{t('Welcome back')}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Log in to UniStay')}</h1>
          <p className="mt-2 text-neutral-600">{t('Students, property owners and admins all sign in here.')}</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {errorMessage && <Alert type="error">{errorMessage}</Alert>}
            {/* Special case: the account exists but the email was never verified */}
            {isNotVerified && (
              <Alert type="info">
                <p>{t('Your email is not verified yet. Check your inbox or get a new link.')}</p>
                <Link
                  to={`/verify-email/sent?email=${encodeURIComponent(email.trim())}`}
                  className="mt-2 inline-block font-semibold text-black underline"
                >
                 {t('Verify my email')}
                </Link>
              </Alert>
            )}

            <Input id="email" label={t('Email')} type="email" autoComplete="email"
              value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />

            <div>
              <Input id="password" label={t('Password')} type="password" autoComplete="current-password"
                value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
              <Link to="/forgot-password" className="mt-2 inline-block text-sm font-medium text-neutral-600 hover:text-black">
               {t('Forgot password?')}
              </Link>
            </div>

            <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
              {isLoading ? t('Logging in...') : t('Log in')}
              {!isLoading && <ArrowRight size={18} aria-hidden="true" className="rtl:-scale-x-100" />}
            </Button>
          </form>

          {/* Info box: one chip for each role */}
          <div className="mt-6 rounded-lg bg-white p-4 ring-1 ring-neutral-200">
            <p className="text-sm font-medium text-neutral-600">{t('You\'ll go straight to your dashboard')}</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {roleChips.map((chip) => (
                <li key={chip.label} className={[
                  'flex',            // Flexbox layout
                  'items-center',    // Center the children vertically
                  'gap-2',           // Space between the children: 0.5rem
                  'rounded-lg',      // Rounded corners
                  'bg-neutral-100',  // Light gray background
                  'px-3',            // Space inside, left and right: 0.75rem
                  'py-1.5',          // Space inside, top and bottom: 0.375rem
                  'text-sm',         // Small text
                  'font-medium',     // Medium-weight text
                ].join(' ')}>
                  <chip.Icon size={16} aria-hidden="true" />
                  {chip.label}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <LoginSidePanel />
    </div>
  )
}

export default Login
