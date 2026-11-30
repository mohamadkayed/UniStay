import { useState } from 'react'
import { ExternalLink } from 'lucide-react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Modal from '../../../components/ui/Modal'
import Select from '../../../components/ui/Select'
import { createCampus, updateCampus } from '../../../services/adminService'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

// Lebanon only, the same box as the server: a pin outside it is a typo (often lat and lng swapped)
const LAT_RANGE = [33.0, 34.7]
const LNG_RANGE = [35.0, 36.7]
const isBetween = (value, [min, max]) => value !== '' && Number(value) >= min && Number(value) <= max

function validateCampus(form, isEditing) {
  const errors = {}
  if (!isEditing && !form.universityId) errors.universityId = t('Choose the university')
  if (form.name.trim().length < 2) errors.name = t('Enter the campus name')
  if (form.city.trim().length < 2) errors.city = t('Enter the city')
  if (!isBetween(form.lat, LAT_RANGE)) errors.lat = t('Between {0} and {1} in Lebanon', [LAT_RANGE[0], LAT_RANGE[1]])
  if (!isBetween(form.lng, LNG_RANGE)) errors.lng = t('Between {0} and {1} in Lebanon', [LNG_RANGE[0], LNG_RANGE[1]])
  return errors
}

// Add a campus (campus = null) or edit one. lat/lng is where "X km from campus" is measured from,
// so the "Open in Google Maps" link lets the admin check the pin before saving.
function CampusModal({ campus, universities, onClose, onDone }) {
  const isEditing = Boolean(campus)
  const [form, setForm] = useState({
    universityId: '', name: campus?.name || '', city: campus?.city || '', lat: campus?.lat ?? '', lng: campus?.lng ?? '',
  })
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const hasPin = isBetween(form.lat, LAT_RANGE) && isBetween(form.lng, LNG_RANGE)

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    const newErrors = validateCampus(form, isEditing)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    const body = { name: form.name.trim(), city: form.city.trim(), lat: Number(form.lat), lng: Number(form.lng) }
    try {
      if (isEditing) await updateCampus(campus._id, { ...body, isActive: campus.isActive })
      else await createCampus(form.universityId, body)
      onDone(isEditing ? t('{0} was saved.', [body.name]) : t('{0} was added. Students can choose it now.', [body.name]))
    } catch (error) {
      setErrors(error.response?.data?.errors || {})
      setErrorMessage(getErrorMessage(error, t('Could not save the campus. Please try again.')))
      setIsLoading(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={isEditing ? t('Edit {0} – {1}', [campus.universityShortName, campus.name]) : t('Add a campus')}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}
        {!isEditing && (
          <Select id="campusUniversity" name="universityId" label={t('University')} placeholder={t('Choose a university')} value={form.universityId}
            onChange={handleChange} error={errors.universityId}
            options={universities.map((university) => ({ value: university._id, label: `${university.shortName} – ${university.name}` }))} />
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <Input id="campusName" name="name" label={t('Campus name')} value={form.name} onChange={handleChange} error={errors.name} placeholder={t('e.g. Beirut Campus')} maxLength={60} />
          <Input id="campusCity" name="city" label={t('City')} value={form.city} onChange={handleChange} error={errors.city} placeholder={t('e.g. Beirut')} maxLength={40} />
          <Input id="campusLat" name="lat" type="number" step="any" label={t('Latitude')} value={form.lat} onChange={handleChange} error={errors.lat} placeholder="33.8938" />
          <Input id="campusLng" name="lng" type="number" step="any" label={t('Longitude')} value={form.lng} onChange={handleChange} error={errors.lng} placeholder="35.5018" />
        </div>
        <p className="text-sm text-neutral-600">
         {t('Tip: in Google Maps, right-click the campus gate and click the numbers to copy them (latitude first).')}
          {hasPin && (
            <a href={`https://www.google.com/maps?q=${form.lat},${form.lng}`} target="_blank" rel="noopener noreferrer"
              className="ms-1 inline-flex items-center gap-1 font-semibold text-black underline underline-offset-2">
             {t('Open in Google Maps')}<ExternalLink size={14} aria-hidden="true" /><span className="sr-only"> {t('(opens in a new tab)')}</span>
            </a>
          )}
        </p>
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>{t('Cancel')}</Button>
          <Button type="submit" isLoading={isLoading}>{isLoading ? t('Saving...') : isEditing ? t('Save') : t('Add campus')}</Button>
        </div>
      </form>
    </Modal>
  )
}

export default CampusModal
