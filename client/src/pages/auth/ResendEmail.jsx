import { useEffect, useState } from 'react'
import { RotateCw } from 'lucide-react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import { resendVerification } from '../../services/authService'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { isValidEmail } from '../../utils/validators'

const COOLDOWN_SECONDS = 60

// "Resend email" button with a 60-second wait. If we don't know the email, ask for it.
function ResendEmail({ email }) {
  const [typedEmail, setTypedEmail] = useState('')
  const [emailError, setEmailError] = useState('')
  const [secondsLeft, setSecondsLeft] = useState(0) // 0 = the button is ready to use
  const [isLoading, setIsLoading] = useState(false)
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  // Count down one second at a time until 0
  useEffect(() => {
    if (secondsLeft === 0) return
    const timerId = setTimeout(() => setSecondsLeft(secondsLeft - 1), 1000)
    return () => clearTimeout(timerId)
  }, [secondsLeft])

  const handleResend = async () => {
    // Use the email from the URL if we have it, otherwise the one the user typed
    const emailToSend = email || typedEmail.trim()
    if (!isValidEmail(emailToSend)) {
      setEmailError('Enter a valid email')
      return
    }
    setEmailError('')
    setSuccessMessage('')
    setErrorMessage('')
    setIsLoading(true)

    try {
      await resendVerification(emailToSend)
      setSuccessMessage('A new verification link is on its way.')
      setSecondsLeft(COOLDOWN_SECONDS)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not resend the email. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="w-full space-y-4 text-left">
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      {!email && (
        <Input id="resendEmail" label="Your email" type="email" autoComplete="email"
          value={typedEmail} onChange={(event) => setTypedEmail(event.target.value)} error={emailError} />
      )}

      <Button onClick={handleResend} isLoading={isLoading} disabled={secondsLeft > 0} size="lg" className="w-full">
        {!isLoading && <RotateCw size={18} aria-hidden="true" />}
        {secondsLeft > 0 ? `Resend again in ${secondsLeft}s` : 'Resend email'}
      </Button>
    </div>
  )
}

export default ResendEmail
