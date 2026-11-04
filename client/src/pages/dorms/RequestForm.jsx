import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Send } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import useAuth from '../../hooks/useAuth'
import { sendRequest } from '../../services/requestService'
import { ROLES } from '../../utils/constants'
import { getTodayText } from '../../utils/formatDate'
import { getErrorMessage } from '../../utils/getErrorMessage'

const MIN_MESSAGE_LENGTH = 10

// Students send a request to the owner. Guests are asked to log in. Owners and admins see nothing.
function RequestForm({ dormId, ownerName }) {
  const { user } = useAuth()
  const [message, setMessage] = useState('')
  const [moveInDate, setMoveInDate] = useState('')
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  if (user && user.role !== ROLES.STUDENT) return null

  if (!user) {
    return (
      <section id="request-form" className="scroll-mt-24 rounded-xl border border-neutral-200 bg-white p-5 text-center">
        <p className="font-semibold">Interested in this home?</p>
        <Link to="/login" className="mt-3 block rounded-lg bg-black px-4 py-3 font-semibold text-white hover:bg-neutral-800">
          Log in to contact the owner
        </Link>
      </section>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    const formErrors = {}
    if (message.trim().length < MIN_MESSAGE_LENGTH) formErrors.message = `Write at least ${MIN_MESSAGE_LENGTH} characters`
    if (!moveInDate) formErrors.moveInDate = 'Choose a move-in date'
    else if (moveInDate < getTodayText()) formErrors.moveInDate = 'The move-in date cannot be in the past'
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      await sendRequest({ dormId, message: message.trim(), moveInDate })
      setSuccessMessage(`Your request was sent to ${ownerName}. You'll get a notification when they reply.`)
      setMessage('')
      setMoveInDate('')
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not send your request. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <section id="request-form" className="scroll-mt-24 rounded-xl border border-neutral-200 bg-white p-5">
      <h2 className="font-bold">Send a request to {ownerName}</h2>
      <form onSubmit={handleSubmit} noValidate className="mt-4 space-y-4">
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}

        <div>
          <label htmlFor="requestMessage" className="mb-1.5 block text-sm font-medium">Message</label>
          <textarea
            id="requestMessage"
            rows={4}
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Hi, is the room still free? Is the deposit refundable?"
            aria-invalid={errors.message ? 'true' : 'false'}
            className={`w-full rounded-lg border px-3 py-2.5 text-sm placeholder:text-neutral-400 focus:outline-none focus:ring-2 focus:ring-black ${
              errors.message ? 'border-red-500' : 'border-neutral-300'
            }`}
          />
          {errors.message && <p className="mt-1.5 text-sm text-red-600">{errors.message}</p>}
        </div>

        <Input id="moveInDate" label="Move-in date" type="date" min={getTodayText()}
          value={moveInDate} onChange={(event) => setMoveInDate(event.target.value)} error={errors.moveInDate} />

        <Button type="submit" size="lg" isLoading={isLoading} className="w-full">
          {!isLoading && <Send size={18} aria-hidden="true" />}
          {isLoading ? 'Sending...' : 'Send request'}
        </Button>
      </form>
    </section>
  )
}

export default RequestForm
