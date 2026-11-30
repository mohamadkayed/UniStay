import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { register } from '../../services/authService'
import { ROLES } from '../../utils/constants'
import { getErrorMessage } from '../../utils/getErrorMessage'
import LanguageSwitch from '../../components/common/LanguageSwitch'
import logo from '../../assets/logo/unistay-logo-black.svg'
import AuthSidePanel from './AuthSidePanel'
import GenderPicker from './GenderPicker'
import RoleToggle from './RoleToggle'
import { validateRegister } from './validateRegister'
import { t } from '../../utils/i18n'

function Register() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  // /register?role=owner opens the form with "Property owner" selected
  const [role, setRole] = useState(searchParams.get('role') === ROLES.OWNER ? ROLES.OWNER : ROLES.STUDENT)
  // All the fields live in one object, so one handler can update any of them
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
    // A checkbox gives "checked" (true/false), the other inputs give "value"
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    // Allow "71 234 567" but send "71234567"
    const phone = form.phone.replace(/\s/g, '')
    // validateRegister returns an object like { email: 'Enter a valid email' }; empty = all good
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
      // The backend sent a verification email, so show the "Check your inbox" page
      navigate(`/verify-email/sent?email=${encodeURIComponent(email)}`)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not create your account. Please try again.')))
    } finally {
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
             {t('Already have an account? ')}
              <Link to="/login" className="font-semibold text-black hover:underline">
               {t('Log in')}
              </Link>
            </p>
          </div>
        </header>

        <div className="mx-auto w-full max-w-lg">
          <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{t('Create account')}</p>
          <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Join UniStay')}</h1>
          <p className="mt-2 text-neutral-600">{t('Free for students and property owners. It takes less than a minute.')}</p>

          <form onSubmit={handleSubmit} noValidate className="mt-8 space-y-5">
            {errorMessage && <Alert type="error">{errorMessage}</Alert>}

            <RoleToggle role={role} onChange={setRole} />

            {/* Fields are grouped in pairs: 2 columns on tablet and up, 1 column on phones */}
            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="fullName" name="fullName" label={t('Full name')} autoComplete="name"
                value={form.fullName} onChange={handleChange} error={errors.fullName} />
              <GenderPicker gender={form.gender} onChange={handleChange} error={errors.gender} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="email" name="email" label={t('Email')} type="email" autoComplete="email"
                value={form.email} onChange={handleChange} error={errors.email} />
              <Input id="phone" name="phone" label={t('Phone')} type="tel" prefix="+961" placeholder="71 234 567"
                autoComplete="tel-national" value={form.phone} onChange={handleChange} error={errors.phone} />
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Input id="password" name="password" label={t('Password')} type="password" autoComplete="new-password"
                value={form.password} onChange={handleChange} error={errors.password} />
              <Input id="confirmPassword" name="confirmPassword" label={t('Confirm password')} type="password"
                autoComplete="new-password" value={form.confirmPassword} onChange={handleChange}
                error={errors.confirmPassword} />
            </div>

            <div>
              <label className="flex items-start gap-3 text-sm text-neutral-600">
                <input type="checkbox" name="acceptedTerms" checked={form.acceptedTerms} onChange={handleChange}
                  className="mt-0.5 h-4 w-4 shrink-0 accent-black" />
               {t('I agree to UniStay\'s Terms of use and Privacy policy.')}
              </label>
              {errors.acceptedTerms && <p className="mt-1.5 text-sm text-red-600">{errors.acceptedTerms}</p>}
            </div>

            <Button type="submit" isLoading={isLoading} size="lg" className="w-full">
              {isLoading ? t('Creating account...') : t('Create account')}
              {!isLoading && <ArrowRight size={18} aria-hidden="true" className="rtl:-scale-x-100" />}
            </Button>
            <p className="text-center text-sm text-neutral-500">{t('We\'ll email you a link to verify your account.')}</p>
          </form>
        </div>
      </section>

      <AuthSidePanel />
    </div>
  )
}

export default Register
