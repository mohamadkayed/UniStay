import { isValidEmail, isValidLebanesePhone, getPasswordError } from '../../utils/validators'
import { t } from '../../utils/i18n'

// Returns an object like { email: 'Enter a valid email' }. Empty object = no errors.
export function validateRegister(form) {
  const errors = {}

  if (form.fullName.trim().length < 3) errors.fullName = t('Enter your full name')

  if (!form.gender) errors.gender = t('Please choose your gender')

  if (!form.email.trim()) errors.email = t('Email is required')
  else if (!isValidEmail(form.email.trim())) errors.email = t('Enter a valid email')

  if (!isValidLebanesePhone(form.phone)) errors.phone = t('Enter an 8-digit Lebanese number')

  const passwordError = getPasswordError(form.password)
  if (passwordError) errors.password = passwordError

  if (!form.confirmPassword) errors.confirmPassword = t('Please confirm your password')
  else if (form.confirmPassword !== form.password) errors.confirmPassword = t('Passwords do not match')

  if (!form.acceptedTerms) errors.acceptedTerms = t('You must accept the terms to continue')

  return errors
}
