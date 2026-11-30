import { t } from './i18n'
export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
}

// Lebanese numbers are 8 digits (without the +961 prefix)
export function isValidLebanesePhone(phone) {
  return /^\d{8}$/.test(phone)
}

// Each password rule as true/false. Used for the live checklist and for getPasswordError.
export function getPasswordChecks(password) {
  return {
    hasMinLength: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
  }
}

// Returns an error message, or an empty string if the password is fine
export function getPasswordError(password) {
  const checks = getPasswordChecks(password)
  if (!checks.hasMinLength) return t('Password must be at least 8 characters')
  if (!checks.hasLetter) return t('Password must contain at least one letter')
  if (!checks.hasNumber) return t('Password must contain at least one number')
  return ''
}
