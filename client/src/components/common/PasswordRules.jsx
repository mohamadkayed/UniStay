import { Check } from 'lucide-react'
import { getPasswordChecks } from '../../utils/validators'
import { t } from '../../utils/i18n'

// Live checklist of the password rules. A rule turns black with a check mark when it is met.
function PasswordRules({ password, confirmPassword }) {
  const checks = getPasswordChecks(password)
  const rules = [
    { label: t('At least 8 characters'), isMet: checks.hasMinLength },
    { label: t('One letter'), isMet: checks.hasLetter },
    { label: t('One number'), isMet: checks.hasNumber },
    { label: t('Passwords match'), isMet: confirmPassword !== '' && confirmPassword === password },
  ]

  return (
    <ul className={[
      'grid',            // Grid layout
      'gap-3',           // Space between the children: 0.75rem
      'rounded-lg',      // Rounded corners
      'bg-neutral-50',   // Very light gray background
      'px-4',            // Space inside, left and right: 1rem
      'py-4',            // Space inside, top and bottom: 1rem
      'text-sm',         // Small text
      'font-medium',     // Medium-weight text
      'sm:grid-cols-2',  // Two equal columns
    ].join(' ')}>
      {rules.map((rule) => (
        <li key={rule.label} className={`flex items-center gap-2 ${rule.isMet ? 'text-black' : 'text-neutral-500'}`}>
          <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full ${
              rule.isMet ? 'bg-black text-white' : 'border-2 border-neutral-300'
            }`}
          >
            {rule.isMet && <Check size={12} strokeWidth={3.5} aria-hidden="true" />}
          </span>
          {rule.label}
          <span className="sr-only">{rule.isMet ? '(done)' : t('(not yet)')}</span>
        </li>
      ))}
    </ul>
  )
}

export default PasswordRules
