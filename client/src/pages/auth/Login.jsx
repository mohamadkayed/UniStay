import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, GraduationCap, House, ShieldCheck } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import useAuth from '../../hooks/useAuth'
import { login } from '../../services/authService'
import { DASHBOARD_PATHS } from '../../utils/constants'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { isValidEmail } from '../../utils/validators'
import logo from '../../assets/logo/unistay-logo-black.svg'
import LoginSidePanel from './LoginSidePanel'

const roleChips = [
  { label: 'Student', Icon: GraduationCap },
  { label: 'Property owner', Icon: House },
  { label: 'Admin', Icon: ShieldCheck },
]

function Login() {
  const navigate = useNavigate()
  const auth = useAuth()

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isNotVerified, setIsNotVerified] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    setIsNotVerified(false)

    const formErrors = {}
    if (!isValidEmail(email.trim())) formErrors.email = 'Enter a valid email'
    if (!password) formErrors.password = 'Password is required'
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      const { token, user } = await login({ email: email.trim(), password })
      auth.login(token, user)
      navigate(DASHBOARD_PATHS[user.role], { replace: true })
    } catch (error) {
      // The backend answers 403 + code EMAIL_NOT_VERIFIED when the account is not verified yet
      if (error.response?.data?.code === 'EMAIL_NOT_VERIFIED') setIsNotVerified(true)
      else setErrorMessage(getErrorMessage(error, 'Could not log you in. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid min-h-screen gap-5 bg-neutral-50 p-4 sm:p-5 lg:grid-cols-2">
      <section className="flex flex-col gap-10 py-4 sm:px-8">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <Link to="/" className="rounded-lg">
            <img src={logo} alt="UniStay home" className="h-8 w-auto" />
          </Link>
          <p className="text-sm text-neutral-600">
            Don&apos;t have an account?{' '}
            <Link to="/register" className="font-semibold text-black hover:underline">Sign up</Link>
          </p>
        </header>

        <div className="m-auto w-full max-w-md">
          <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">Welcome back</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Log in to UniStay</h1>
          <p className="mt-2 text-neutral-600">Students, property owners and admins all sign in here.</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {errorMessage && <Alert type="error">{errorMessage}</Alert>}
            {isNotVerified && (
              <Alert type="info">
                <p>Your email is not verified yet. Check your inbox or get a new link.</p>
                <Link
                  to={`/verify-email/sent?email=${encodeURIComponent(email.trim())}`}
                  className="mt-2 inline-block font-semibold text-black underline"
                >
                  Verify my email
                </Link>
              </Alert>
            )}

            <Input id="email" label="Email" type="email" autoComplete="email"
              value={email} onChange={(event) => setEmail(event.target.value)} error={errors.email} />

            <div>
              <Input id="password" label="Password" type="password" autoComplete="current-password"
                value={password} onChange={(event) => setPassword(event.target.value)} error={errors.password} />
              <Link to="/forgot-password" className="mt-2 inline-block text-sm font-medium text-neutral-600 hover:text-black">
                Forgot password?
              </Link>
            </div>

            <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
              {isLoading ? 'Logging in...' : 'Log in'}
              {!isLoading && <ArrowRight size={18} aria-hidden="true" />}
            </Button>
          </form>

          <div className="mt-6 rounded-lg bg-white p-4 ring-1 ring-neutral-200">
            <p className="text-sm font-medium text-neutral-600">You&apos;ll go straight to your dashboard</p>
            <ul className="mt-3 flex flex-wrap gap-2">
              {roleChips.map((chip) => (
                <li key={chip.label} className="flex items-center gap-2 rounded-lg bg-neutral-100 px-3 py-1.5 text-sm font-medium">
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
