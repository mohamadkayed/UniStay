import { useEffect, useRef, useState } from 'react'
import { Link, useParams, useSearchParams } from 'react-router-dom'
import { ArrowRight, CircleCheck, Mail, TriangleAlert } from 'lucide-react'
import Loader from '../../components/ui/Loader'
import { verifyEmail } from '../../services/authService'
import CenteredAuthLayout from './CenteredAuthLayout'
import ResendEmail from './ResendEmail'
import VerifySteps from './VerifySteps'
import { t } from '../../utils/i18n'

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

  const [status, setStatus] = useState('loading') // 'loading' | 'success' | 'error'
  // React runs effects twice in development. A link can only be used once,
  // so this flag makes sure we send the verify request only one time.
  const hasRequested = useRef(false)

  // Runs when the page opens (and if the token changes). No token = nothing to verify.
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
          <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Check your inbox')}</h1>
          <p className="mt-3 text-neutral-600">
           {t('We sent a verification link to')}
            <br />
            <strong className="font-semibold text-black">{email || t('your email address')}</strong>
          </p>
        </div>

        <VerifySteps currentStep={2} />

        <p className="w-full rounded-lg bg-neutral-50 px-4 py-3 text-start text-sm text-neutral-700">
          <strong className="text-black">{t('Waiting for verification.')}</strong> {t('Click the link in the email, then log in.')}
        </p>

        <ResendEmail email={email} />
        <Link to="/register" className="text-sm font-medium hover:underline">
         {t('Use a different email')}
        </Link>

        <p className="w-full border-t border-neutral-100 pt-5 text-sm text-neutral-500">
         {t('Didn\'t get it? Check your spam or promotions folder. You can resend once every 60 seconds.')}
        </p>
      </CenteredAuthLayout>
    )
  }

  // 2. Opened the link from the email
  return (
    <CenteredAuthLayout>
      {status === 'loading' && (
        <div className="py-10">
          <Loader size={36} label={t('Verifying your email')} />
          <p className="mt-4 text-neutral-600">{t('Verifying your email...')}</p>
        </div>
      )}

      {status === 'success' && (
        <>
          <StatusIcon Icon={CircleCheck} />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Email verified')}</h1>
            <p className="mt-3 text-neutral-600">{t('Your account is ready. You can log in now.')}</p>
          </div>
          <VerifySteps currentStep={3} />
          <Link
            to="/login"
            className={[
              'flex',                  // Flexbox layout
              'w-full',                // Full width
              'items-center',          // Center the children vertically
              'justify-center',        // Center the children horizontally
              'gap-2',                 // Space between the children: 0.5rem
              'rounded-lg',            // Rounded corners
              'bg-black',              // Black background
              'px-5',                  // Space inside, left and right: 1.25rem
              'py-3.5',                // Space inside, top and bottom: 0.875rem
              'text-base',             // Normal text size
              'font-semibold',         // Semi-bold text
              'text-white',            // White text
              'hover:bg-neutral-800',  // On hover: dark gray background
            ].join(' ')}
          >
           {t('Go to login')}
            <ArrowRight size={18} aria-hidden="true" className="rtl:-scale-x-100" />
          </Link>
        </>
      )}

      {status === 'error' && (
        <>
          <StatusIcon Icon={TriangleAlert} />
          <div>
            <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">{t('Link invalid or expired')}</h1>
            <p className="mt-3 text-neutral-600">{t('This link doesn\'t work anymore. Enter your email and we\'ll send you a new one.')}</p>
          </div>
          <ResendEmail />
        </>
      )}
    </CenteredAuthLayout>
  )
}

export default VerifyEmail
