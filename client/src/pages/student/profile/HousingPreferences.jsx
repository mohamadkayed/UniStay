import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import CheckboxGroup from '../../../components/ui/CheckboxGroup'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import { updatePreferences } from '../../../services/userService'
import { AMENITIES, CITIES, ROOM_TYPES, TRANSPORT_MODES } from '../../../utils/constants'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { t } from '../../../utils/i18n'

// preferences can be missing for a new student
function HousingPreferences({ preferences = {} }) {
  const [form, setForm] = useState({
    maxBudget: preferences.maxBudget ? String(preferences.maxBudget) : '',
    roomTypes: preferences.roomTypes || [],
    cities: preferences.cities || [],
    amenities: preferences.amenities || [],
    transportMode: preferences.transportMode || '',
  })
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    const formErrors = {}
    if (Number(form.maxBudget) <= 0) formErrors.maxBudget = t('Enter a budget above 0')
    if (!form.transportMode) formErrors.transportMode = t('Choose how you get to campus')
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      await updatePreferences({ ...form, maxBudget: Number(form.maxBudget) })
      setSuccessMessage(t('Your housing preferences were saved.'))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not save your preferences. Please try again.')))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      <div className="grid gap-5 sm:grid-cols-2">
        <Input id="maxBudget" label={t('Max budget ($ / month)')} type="number" min="1" placeholder={t('e.g. 500')}
          value={form.maxBudget} onChange={(event) => setForm({ ...form, maxBudget: event.target.value })} error={errors.maxBudget} />
        <Select id="transportMode" label={t('Transport mode')} options={TRANSPORT_MODES}
          value={form.transportMode} onChange={(event) => setForm({ ...form, transportMode: event.target.value })} error={errors.transportMode} />
      </div>

      <CheckboxGroup label={t('Room types')} options={ROOM_TYPES} selected={form.roomTypes}
        onChange={(roomTypes) => setForm({ ...form, roomTypes })} />
      <CheckboxGroup label={t('Preferred cities')} options={CITIES} selected={form.cities}
        onChange={(cities) => setForm({ ...form, cities })} />
      <CheckboxGroup label={t('Must-have amenities')} options={AMENITIES} selected={form.amenities}
        onChange={(amenities) => setForm({ ...form, amenities })} />

      <Button type="submit" isLoading={isLoading}>{isLoading ? t('Saving...') : t('Save preferences')}</Button>
    </form>
  )
}

export default HousingPreferences
