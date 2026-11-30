import { useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Send } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import useAuth from '../../hooks/useAuth'
import useFetch from '../../hooks/useFetch'
import { getMyRequests, sendRequest } from '../../services/requestService'
import { POLICY_FOR_GENDER, ROLES } from '../../utils/constants'
import { getTodayText } from '../../utils/formatDate'
import { getErrorMessage } from '../../utils/getErrorMessage'
import ExistingRequest from './ExistingRequest'
import { t } from '../../utils/i18n'

const MIN_MESSAGE_LENGTH = 10
const OPEN_STATUSES = ['pending', 'accepted'] // a cancelled or rejected request can be sent again

// Students send a request to the owner. Guests are asked to log in. Owners and admins see nothing.
function RequestForm({ dormId, ownerName, genderPolicy }) {
  const { user } = useAuth()
  const location = useLocation() // so the login page can bring the student back to this dorm
  const [message, setMessage] = useState('')
  const [moveInDate, setMoveInDate] = useState('')
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  // My request for this dorm (at most one). Only students have requests, so guests skip the call.
  const isStudent = user?.role === ROLES.STUDENT
  const myRequest = useFetch(() => (isStudent ? getMyRequests({ listingId: dormId, limit: 1 }) : Promise.resolve(null)), [dormId, isStudent])
  const existingRequest = myRequest.data?.requests[0]

  // Owners and admins cannot send requests, so they get no form
  if (user && user.role !== ROLES.STUDENT) return null

  // A dorm of the other gender: say why instead of showing a form the server would refuse.
  // (An older login may not have the gender saved yet; then the server still checks it.)
  if (user?.gender && genderPolicy !== POLICY_FOR_GENDER[user.gender]) {
    return (
      <section id="request-form" className="scroll-mt-24 rounded-xl border border-neutral-200 bg-white p-5 text-center">
        <p className="font-semibold">{t('This home is for {0} only', [t(genderPolicy)])}</p>
        <p className="mt-1 text-sm text-neutral-600">{t('You can only send requests to dorms for your gender.')}</p>
        <Link to={`/search?gender=${POLICY_FOR_GENDER[user.gender]}`} className="mt-3 inline-block rounded text-sm font-semibold underline hover:text-neutral-600">
         {t('See {0}-only dorms', [t(POLICY_FOR_GENDER[user.gender])])}
        </Link>
      </section>
    )
  }

  // Guests see a login button instead of the form
  if (!user) {
    return (
      <section id="request-form" className="scroll-mt-24 rounded-xl border border-neutral-200 bg-white p-5 text-center">
        <p className="font-semibold">{t('Interested in this home?')}</p>
        <Link to="/login" state={{ from: location.pathname }} className={[
          'mt-3',                  // Space outside, top: 0.75rem
          'block',                 // Show as a block
          'rounded-lg',            // Rounded corners
          'bg-black',              // Black background
          'px-4',                  // Space inside, left and right: 1rem
          'py-3',                  // Space inside, top and bottom: 0.75rem
          'font-semibold',         // Semi-bold text
          'text-white',            // White text
          'hover:bg-neutral-800',  // On hover: dark gray background
        ].join(' ')}>
         {t('Log in to contact the owner')}
        </Link>
      </section>
    )
  }

  if (existingRequest && OPEN_STATUSES.includes(existingRequest.status)) {
    return <ExistingRequest request={existingRequest} sentMessage={successMessage} />
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    // Dates are "YYYY-MM-DD" text, so comparing them as text works for "not in the past"
    const formErrors = {}
    if (message.trim().length < MIN_MESSAGE_LENGTH) formErrors.message = t('Write at least {0} characters', [MIN_MESSAGE_LENGTH])
    if (!moveInDate) formErrors.moveInDate = t('Choose a move-in date')
    else if (moveInDate < getTodayText()) formErrors.moveInDate = t('The move-in date cannot be in the past')
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      await sendRequest({ dormId, message: message.trim(), moveInDate })
      setSuccessMessage(t('Your request was sent to {0}. You\'ll get a notification when they reply.', [ownerName]))
      setMessage('')
      setMoveInDate('')
      myRequest.refetch() // the form turns into "Open the conversation"
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not send your request. Please try again.')))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section id="request-form" className="scroll-mt-24 rounded-xl border border-neutral-200 bg-white p-5">
      <h2 className="font-bold">{t('Send a request to {0}', [ownerName])}</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}

        <div>
          <label htmlFor="requestMessage" className="mb-1.5 block text-sm font-medium">{t('Message')}</label>
          <textarea
            id="requestMessage"
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder={t('Hi, is the room still free? Is the deposit refundable?')}
            aria-invalid={errors.message ? 'true' : 'false'}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black ${
              errors.message ? 'border-red-500' : 'border-neutral-300'
            }`}
          />
          {errors.message && <p className="mt-1.5 text-sm text-red-600">{errors.message}</p>}
        </div>

        <Input id="moveInDate" label={t('Move-in date')} type="date" min={getTodayText()}
          value={moveInDate} onChange={(event) => setMoveInDate(event.target.value)} error={errors.moveInDate} />

        <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
          {!isLoading && <Send size={18} aria-hidden="true" className="rtl:-scale-x-100" />}
          {isLoading ? t('Sending...') : t('Send request')}
        </Button>
      </form>
    </section>
  )
}

export default RequestForm
