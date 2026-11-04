import { Check } from 'lucide-react'
import { getPasswordChecks } from '../../utils/validators'

// Live checklist of the password rules. A rule turns black with a check mark when it is met.
function PasswordRules({ password, confirmPassword }) {
  const checks = getPasswordChecks(password)
  const rules = [
    { label: 'At least 8 characters', isMet: checks.hasMinLength },
    { label: 'One letter', isMet: checks.hasLetter },
    { label: 'One number', isMet: checks.hasNumber },
    { label: 'Passwords match', isMet: confirmPassword !== '' && confirmPassword === password },
  ]

  return (
    <ul className="grid gap-3 rounded-lg bg-neutral-50 px-4 py-4 text-sm font-medium sm:grid-cols-2">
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
          <span className="sr-only">{rule.isMet ? '(done)' : '(not yet)'}</span>
        </li>
      ))}
    </ul>
  )
}

export default PasswordRules
