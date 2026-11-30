import { GraduationCap, House } from 'lucide-react'
import { ROLES } from '../../utils/constants'
import { t } from '../../utils/i18n'

const roleOptions = [
  { value: ROLES.STUDENT, label: t('Student'), description: t('Find and compare homes'), Icon: GraduationCap },
  { value: ROLES.OWNER, label: t('Property owner'), description: t('List and manage rooms'), Icon: House },
]

// Choose "Student" or "Property owner". The parent (Register) owns the value; we only report the choice.
function RoleToggle({ role, onChange }) {
  return (
    <fieldset>
      <legend className="mb-3 text-sm font-medium text-neutral-900">{t('I am a')}</legend>
      <div className="grid grid-cols-2 gap-3">
        {roleOptions.map((option) => {
          const isSelected = role === option.value
          return (
            <label
              key={option.value}
              className={`relative flex cursor-pointer flex-col gap-3 rounded-xl border-2 bg-white p-4 has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-black has-[:focus-visible]:ring-offset-2 ${
                isSelected ? 'border-black' : 'border-neutral-200 hover:border-neutral-300'
              }`}
            >
              <input
                type="radio"
                name="role"
                value={option.value}
                checked={isSelected}
                onChange={() => onChange(option.value)}
                className="absolute end-4 top-4 h-4 w-4 accent-black"
              />
              <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-neutral-100">
                <option.Icon size={22} aria-hidden="true" />
              </span>
              <span>
                <span className="block text-sm font-semibold sm:text-base">{option.label}</span>
                <span className="block text-xs text-neutral-500 sm:text-sm">{option.description}</span>
              </span>
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default RoleToggle
