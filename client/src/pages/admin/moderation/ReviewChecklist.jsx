import { useState } from 'react'
import { MODERATION_CHECKLIST } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// A reminder of what to check before approving. Only on the screen: the ticks are not saved anywhere.
// The parent gives it a new key for each listing, so the ticks start empty for the next one.
function ReviewChecklist() {
  const [checked, setChecked] = useState([])

  const handleToggle = (value) => {
    setChecked(checked.includes(value) ? checked.filter((item) => item !== value) : [...checked, value])
  }

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="font-bold">{t('Before you approve')}</h2>
        <p className="text-sm text-neutral-500">{t('{0} of {1} checked', [checked.length, MODERATION_CHECKLIST.length])}</p>
      </div>
      <ul className="mt-4 space-y-3">
        {MODERATION_CHECKLIST.map((item) => (
          <li key={item.value}>
            <label className="flex cursor-pointer items-start gap-2.5 text-sm">
              <input
                type="checkbox"
                checked={checked.includes(item.value)}
                onChange={() => handleToggle(item.value)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-black"
              />
              {item.label}
            </label>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default ReviewChecklist
