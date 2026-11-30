import { useState } from 'react'
import { X } from 'lucide-react'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Select from '../ui/Select'
import { AMENITIES, CITIES, GENDER_POLICIES, ROOM_TYPES } from '../../utils/constants'
import { t } from '../../utils/i18n'

// Search filters. Changes stay in a "draft" until the user presses Apply.
// filters: the filters now in the URL. onClose: only given on mobile (closes the full-screen panel).
function Filters({ filters, universities, onApply, onClear, onClose }) {
  const [draft, setDraft] = useState(filters)
  const [rentError, setRentError] = useState('')

  const handleChange = (event) => {
    setDraft({ ...draft, [event.target.name]: event.target.value })
  }

  // Ticking an amenity adds it to the list; ticking it again removes it
  const handleAmenityChange = (amenity) => {
    const amenities = draft.amenities.includes(amenity)
      ? draft.amenities.filter((item) => item !== amenity)
      : [...draft.amenities, amenity]
    setDraft({ ...draft, amenities })
  }

  const handleSubmit = (event) => {
    event.preventDefault()
    // Min rent cannot be higher than max rent
    if (draft.minRent && draft.maxRent && Number(draft.minRent) > Number(draft.maxRent)) {
      setRentError(t('Min rent must be lower than max rent'))
      return
    }
    setRentError('')
    onApply(draft) // the parent writes the draft into the URL
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{t('Filters')}</h2>
        {onClose && (
          <button type="button" onClick={onClose} aria-label={t('Close filters')} className="rounded-lg p-2 hover:bg-neutral-100 lg:hidden">
            <X size={20} aria-hidden="true" />
          </button>
        )}
      </div>

      <Select id="university" name="university" label={t('University')} placeholder={t('Any university')}
        options={(universities || []).map((item) => ({ value: item._id, label: item.name }))}
        value={draft.university} onChange={handleChange} />
      <Select id="city" name="city" label={t('City')} placeholder={t('Any city')} options={CITIES}
        value={draft.city} onChange={handleChange} />

      <fieldset>
        <legend className="mb-1.5 text-sm font-medium text-neutral-900">{t('Monthly rent ($)')}</legend>
        <div className="grid grid-cols-2 gap-3">
          <Input id="minRent" name="minRent" label={t('Min')} type="number" min="0" placeholder="150"
            value={draft.minRent} onChange={handleChange} />
          <Input id="maxRent" name="maxRent" label={t('Max')} type="number" min="0" placeholder="600"
            value={draft.maxRent} onChange={handleChange} />
        </div>
        {rentError && <p className="mt-1.5 text-sm text-red-600">{rentError}</p>}
      </fieldset>

      <Select id="roomType" name="roomType" label={t('Room type')} placeholder={t('Any room type')} options={ROOM_TYPES}
        value={draft.roomType} onChange={handleChange} />
      <Select id="gender" name="gender" label={t('Gender')} placeholder={t('Any')} options={GENDER_POLICIES}
        value={draft.gender} onChange={handleChange} />

      <fieldset>
        <legend className="mb-2 text-sm font-medium text-neutral-900">{t('Amenities')}</legend>
        <div className="grid grid-cols-2 gap-2">
          {AMENITIES.map((amenity) => (
            <label key={amenity.value} className="flex cursor-pointer items-center gap-2 text-sm text-neutral-700">
              <input type="checkbox" checked={draft.amenities.includes(amenity.value)}
                onChange={() => handleAmenityChange(amenity.value)} className="h-4 w-4 accent-black" />
              {amenity.label}
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex gap-3 pt-2">
        <Button type="submit" className="flex-1">{t('Apply')}</Button>
        <Button variant="secondary" onClick={onClear} className="flex-1">{t('Clear')}</Button>
      </div>
    </form>
  )
}

export default Filters
