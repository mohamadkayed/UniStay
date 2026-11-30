import { t } from '../../utils/i18n'
// A group of checkboxes for a multiple choice. selected is the list of chosen values.
// options is a list of strings (['Beirut', 'Saida']) or of { value, label } objects.
// maxSelected is optional: when reached, the unticked boxes are disabled.
function CheckboxGroup({ label, options, selected, onChange, maxSelected }) {
  const handleToggle = (value) => {
    const newSelected = selected.includes(value)
      ? selected.filter((item) => item !== value)
      : [...selected, value]
    onChange(newSelected)
  }

  return (
    <fieldset>
      <legend className="mb-2 text-sm font-medium text-neutral-900">{label}</legend>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {options.map((option) => {
          const value = typeof option === 'string' ? option : option.value
          const text = typeof option === 'string' ? t(option) : option.label
          const isChecked = selected.includes(value)
          const isDisabled = !isChecked && selected.length >= maxSelected
          return (
            <label key={value} className={`flex items-center gap-2 text-sm ${isDisabled ? 'cursor-not-allowed text-neutral-400' : 'cursor-pointer text-neutral-700'}`}>
              <input type="checkbox" checked={isChecked} disabled={isDisabled} onChange={() => handleToggle(value)} className="h-4 w-4 accent-black" />
              {text}
            </label>
          )
        })}
      </div>
    </fieldset>
  )
}

export default CheckboxGroup
