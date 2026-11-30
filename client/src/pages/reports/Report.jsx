import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import EmptyState from '../../components/ui/EmptyState'
import Loader from '../../components/ui/Loader'
import useFetch from '../../hooks/useFetch'
import { getDorm } from '../../services/dormService'
import { createReport } from '../../services/reportService'
import { getRoommate } from '../../services/roommateService'
import { REPORT_REASONS } from '../../utils/constants'
import { getErrorMessage } from '../../utils/getErrorMessage'
import ReportSent from './ReportSent'
import { t } from '../../utils/i18n'

const MAX_DETAILS_LENGTH = 500
const OTHER_REASON = 'other' // with this reason the details text is required

// Resolves to the name shown on the page, so the student can see what they are reporting
async function loadTargetName(type, id) {
  if (type === 'dorm') {
    const dorm = await getDorm(id)
    return dorm.title
  }
  const user = await getRoommate(id)
  return user.fullName.split(' ')[0]
}

function validate(form) {
  const errors = {}
  if (!form.reason) errors.reason = t('Choose a reason')
  if (form.reason === OTHER_REASON && !form.details.trim()) errors.details = t('Tell us what is wrong')
  return errors
}

// type comes from the URL: /report/dorm/2 or /report/user/rm-1
function Report() {
  const { type, id } = useParams()
  // The list of reasons depends on what is reported. An unknown type gives undefined.
  const reasons = REPORT_REASONS[type]
  const { data: targetName, isLoading, error, errorStatus, refetch } = useFetch(
    () => (reasons ? loadTargetName(type, id) : Promise.resolve(null)),
    [type, id],
  )
  const [form, setForm] = useState({ reason: '', details: '' })
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isSending, setIsSending] = useState(false)
  const [isSent, setIsSent] = useState(false) // true = show the "report sent" page

  // Where the "back" link goes: the dorm page or the roommate page
  const backPath = type === 'dorm' ? `/dorms/${id}` : `/roommates/${id}`

  if (!reasons || errorStatus === 404 || errorStatus === 400) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <EmptyState title={t('Nothing to report here')} message={t('This page or person does not exist anymore.')}>
          <Link to="/" className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">{t('Go home')}</Link>
        </EmptyState>
      </div>
    )
  }

  if (isLoading) return <div className="py-32"><Loader size={36} label={t('Loading')} /></div>

  if (error) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16">
        <Alert type="error">
          <p>{error}</p>
          <Button variant="secondary" onClick={refetch} className="mt-3"><RotateCw size={16} aria-hidden="true" />{t('Try again')}</Button>
        </Alert>
      </div>
    )
  }

  if (isSent) return <ReportSent targetName={targetName} backPath={backPath} />

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')

    const formErrors = validate(form)
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsSending(true)
    try {
      await createReport({ targetType: type, targetId: id, reason: form.reason, details: form.details.trim() })
      setIsSent(true)
    } catch (requestError) {
      setErrorMessage(getErrorMessage(requestError, t('Could not send your report. Please try again.')))
    } finally {
      setIsSending(false)
    }
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 sm:py-10">
      <div className="space-y-6 rounded-xl border border-neutral-200 bg-white p-5 sm:p-8">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight">{t('What\'s wrong?')}</h1>
          <p className="mt-2 text-neutral-600">{t('Reports are private. An admin reviews every report.')}</p>
        </div>

        <p className="rounded-lg bg-neutral-50 p-3 text-sm">
          {type === 'dorm' ? t('Reporting the listing') : t('Reporting the user')} <strong>{targetName}</strong>
        </p>

        <form onSubmit={handleSubmit} noValidate className="space-y-6">
          <fieldset>
            <legend className="mb-2 text-sm font-medium">{t('Reason')}</legend>
            <div className="grid gap-2 sm:grid-cols-2">
              {reasons.map((reason) => (
                <label key={reason.value} className={`flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm ${form.reason === reason.value ? 'border-black bg-neutral-50 font-semibold' : 'border-neutral-200'}`}>
                  <input type="radio" name="reason" value={reason.value} checked={form.reason === reason.value}
                    onChange={() => setForm({ ...form, reason: reason.value })} className="h-4 w-4 accent-black" />
                  {reason.label}
                </label>
              ))}
            </div>
            {errors.reason && <p className="mt-1.5 text-sm text-red-600">{errors.reason}</p>}
          </fieldset>

          <div>
            <label htmlFor="details" className="mb-1.5 block text-sm font-medium">
             {t('Details')} {form.reason === OTHER_REASON ? '(required)' : '(optional)'}
            </label>
            <textarea id="details" rows={4} maxLength={MAX_DETAILS_LENGTH} value={form.details} aria-invalid={errors.details ? 'true' : 'false'}
              onChange={(event) => setForm({ ...form, details: event.target.value })}
              className={`w-full rounded-lg border px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black ${errors.details ? 'border-red-500' : 'border-neutral-300'}`} />
            <div className="mt-1 flex justify-between gap-3">
              <p className="text-sm text-red-600">{errors.details}</p>
              <p className="shrink-0 text-xs text-neutral-500">{form.details.length} / {MAX_DETAILS_LENGTH}</p>
            </div>
          </div>

          {errorMessage && <Alert type="error">{errorMessage}</Alert>}

          <div className="flex flex-wrap justify-end gap-2 border-t border-neutral-200 pt-5">
            <Link to={backPath} className="rounded-lg border border-neutral-300 px-4 py-2.5 text-sm font-semibold hover:bg-neutral-100">{t('Cancel')}</Link>
            <Button type="submit" isLoading={isSending}>{isSending ? t('Sending...') : t('Submit report')}</Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default Report
