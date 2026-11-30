import { Link } from 'react-router-dom'
import { CircleCheck } from 'lucide-react'
import { t } from '../../../utils/i18n'

// Shown after a successful submit, instead of the preview
function SubmitSuccess({ title }) {
  return (
    <div className="mx-auto max-w-lg rounded-xl border border-neutral-200 bg-white p-8 text-center">
      <CircleCheck size={48} className="mx-auto" aria-hidden="true" />
      <h1 className="mt-4 text-2xl font-extrabold tracking-tight">{t('Submitted')}</h1>
      <p className="mt-2 text-neutral-600">
        <span className="font-semibold text-black">{title}</span> {t('is waiting for review. Listings are usually reviewed within 48 hours. We will send you a notification when it is approved, or tell you what to change.')}
      </p>
      <Link to="/owner/listings" className="mt-6 inline-flex rounded-lg bg-black px-5 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800 focus:outline-none focus-visible:ring-2 focus-visible:ring-black focus-visible:ring-offset-2">
       {t('Go to my listings')}
      </Link>
    </div>
  )
}

export default SubmitSuccess
