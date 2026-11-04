import { isValidEmail, isValidLebanesePhone, getPasswordError } from '../../utils/validators'

// Returns an object like { email: 'Enter a valid email' }. Empty object = no errors.
export function validateRegister(form) {
  const errors = {}

  if (form.fullName.trim().length < 3) errors.fullName = 'Enter your full name'

  if (!form.gender) errors.gender = 'Please choose your gender'

  if (!form.email.trim()) errors.email = 'Email is required'
  else if (!isValidEmail(form.email.trim())) errors.email = 'Enter a valid email'

  if (!isValidLebanesePhone(form.phone)) errors.phone = 'Enter an 8-digit Lebanese number'

  const passwordError = getPasswordError(form.password)
  if (passwordError) errors.password = passwordError

  if (!form.confirmPassword) errors.confirmPassword = 'Please confirm your password'
  else if (form.confirmPassword !== form.password) errors.confirmPassword = 'Passwords do not match'

  if (!form.acceptedTerms) errors.acceptedTerms = 'You must accept the terms to continue'

  return errors
}
