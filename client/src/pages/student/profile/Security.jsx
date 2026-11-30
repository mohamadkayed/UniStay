import { useState } from 'react'
import PasswordRules from '../../../components/common/PasswordRules'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import useAuth from '../../../hooks/useAuth'
import { changePassword } from '../../../services/userService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getPasswordError } from '../../../utils/validators'
import { t } from '../../../utils/i18n'

const EMPTY_FORM = { currentPassword: '', newPassword: '', confirmPassword: '' }

function Security() {
  const { user, login } = useAuth()
  const [form, setForm] = useState(EMPTY_FORM)
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    const formErrors = {}
    if (!form.currentPassword) formErrors.currentPassword = t('Enter your current password')
    const passwordError = getPasswordError(form.newPassword)
    if (passwordError) formErrors.newPassword = passwordError
    else if (form.newPassword === form.currentPassword) formErrors.newPassword = t('The new password must be different')
    if (!form.confirmPassword) formErrors.confirmPassword = t('Please confirm your password')
    else if (form.confirmPassword !== form.newPassword) formErrors.confirmPassword = t('Passwords do not match')
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      // The server logs out every other device and sends a new token for this one
      const { token } = await changePassword({ currentPassword: form.currentPassword, newPassword: form.newPassword })
      login(token, user)
      setSuccessMessage(t('Your password was changed. Other devices were logged out.'))
      setForm(EMPTY_FORM)
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not change your password. Please try again.')))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      <Input id="currentPassword" name="currentPassword" label={t('Current password')} type="password" autoComplete="current-password"
        value={form.currentPassword} onChange={handleChange} error={errors.currentPassword} />
      <Input id="newPassword" name="newPassword" label={t('New password')} type="password" autoComplete="new-password"
        value={form.newPassword} onChange={handleChange} error={errors.newPassword} />
      <Input id="confirmPassword" name="confirmPassword" label={t('Confirm new password')} type="password" autoComplete="new-password"
        value={form.confirmPassword} onChange={handleChange} error={errors.confirmPassword} />

      <PasswordRules password={form.newPassword} confirmPassword={form.confirmPassword} />

      <Button type="submit" isLoading={isLoading}>{isLoading ? t('Saving...') : t('Change password')}</Button>
    </form>
  )
}

export default Security
