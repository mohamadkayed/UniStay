import { Star } from 'lucide-react'
import { plural, t } from '../../utils/i18n'

const STARS = [1, 2, 3, 4, 5]

// A star is filled if its number is not higher than the (rounded) value
function getStarClasses(star, value) {
  return star <= Math.round(value) ? 'fill-black text-black' : 'text-neutral-300'
}

// Without onChange: read-only stars. With onChange: 5 radio buttons drawn as stars.
// name groups the radio buttons, so each rating in a form needs its own name.
function StarRating({ value = 0, onChange, label, name, error, size = 20 }) {
  if (!onChange) {
    return (
      <span role="img" aria-label={t('{0} out of 5 stars', [value])} className="inline-flex gap-0.5">
        {STARS.map((star) => (
          <Star key={star} size={size} className={getStarClasses(star, value)} aria-hidden="true" />
        ))}
      </span>
    )
  }

  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-medium text-neutral-900">{label}</legend>
      <div className="flex gap-1">
        {STARS.map((star) => (
          <label key={star} className="cursor-pointer rounded has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-black">
            <input type="radio" name={name} value={star} checked={value === star} onChange={() => onChange(star)} className="sr-only" />
            <Star size={size} className={getStarClasses(star, value)} aria-hidden="true" />
            <span className="sr-only">{plural(star, '1 star', '{0} stars')}</span>
          </label>
        ))}
      </div>
      {error && <p className="mt-1.5 text-sm text-red-600">{error}</p>}
    </fieldset>
  )
}

export default StarRating
