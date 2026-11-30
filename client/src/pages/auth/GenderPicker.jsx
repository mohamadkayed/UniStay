import { GENDERS } from '../../utils/constants'
import { t } from '../../utils/i18n'

// Two big radio buttons (male / female). The real radio input is hidden; the label looks like a button.
function GenderPicker({ gender, onChange, error }) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-neutral-900">{t('Gender')}</legend>
      <div className="grid grid-cols-2 gap-2">
        {GENDERS.map((option) => {
          const isSelected = gender === option.value
          return (
            <label
              key={option.value}
              className={`flex cursor-pointer items-center justify-center rounded-lg border px-3 py-2.5 text-sm font-medium has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-black ${
                isSelected ? 'border-black bg-black text-white' : 'border-neutral-300 bg-white hover:bg-neutral-100'
              } ${error && !isSelected ? 'border-red-500' : ''}`}
            >
              <input
                type="radio"
                name="gender"
                value={option.value}
                checked={isSelected}
                onChange={onChange}
                className="sr-only" // hidden on screen, but screen readers and the keyboard still use it
              />
              {option.label}
            </label>
          )
        })}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </fieldset>
  )
}

export default GenderPicker
