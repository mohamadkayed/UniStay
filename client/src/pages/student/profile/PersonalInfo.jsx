import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import useAuth from '../../../hooks/useAuth'
import { updateProfile } from '../../../services/userService'
import { GENDERS, STUDY_YEARS } from '../../../utils/constants'
import { getErrorMessage } from '../../../utils/getErrorMessage'
import { getInitials } from '../../../utils/getInitials'
import { isValidLebanesePhone } from '../../../utils/validators'
import { t } from '../../../utils/i18n'

function validate(form) {
  const errors = {}
  if (form.fullName.trim().length < 3) errors.fullName = t('Enter your full name')
  if (!isValidLebanesePhone(form.phone)) errors.phone = t('Enter an 8-digit Lebanese number')
  if (!form.university) errors.university = t('Choose your university')
  if (!form.major.trim()) errors.major = t('Enter your major')
  if (!form.year) errors.year = t('Choose your year')
  if (!form.gender) errors.gender = t('Choose your gender')
  return errors
}

// The "Personal info" tab. The form starts with the saved profile values (|| '' covers a missing field).
function PersonalInfo({ profile, universities }) {
  const { updateUser } = useAuth() // updates the name stored in AuthContext
  const [form, setForm] = useState({
    fullName: profile.fullName || '',
    phone: profile.phone || '',
    university: profile.university || '',
    major: profile.major || '',
    year: profile.year ? String(profile.year) : '',
    gender: profile.gender || '',
  })
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  // One handler for all fields: the input's "name" says which one to update
  const handleChange = (event) => {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    // Allow "71 234 567" but send "71234567"
    const cleanForm = { ...form, phone: form.phone.replace(/\s/g, ''), fullName: form.fullName.trim(), major: form.major.trim() }
    const formErrors = validate(cleanForm)
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      // The select gives text ("2"), but the backend expects a number
      const changes = { ...cleanForm, year: Number(cleanForm.year) }
      await updateProfile(changes)
      // The sidebar shows the name from AuthContext, so it must change there too
      updateUser(changes)
      setSuccessMessage(t('Your personal info was saved.'))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not save your personal info. Please try again.')))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      <div className="flex items-center gap-4">
        <span className={[
          'flex',            // Flexbox layout
          'h-16',            // Height: 4rem
          'w-16',            // Width: 4rem
          'shrink-0',        // Never shrink
          'items-center',    // Center the children vertically
          'justify-center',  // Center the children horizontally
          'rounded-xl',      // Larger rounded corners
          'bg-neutral-100',  // Light gray background
          'text-xl',         // Extra large text
          'font-bold',       // Bold text
        ].join(' ')} aria-hidden="true">
          {getInitials(form.fullName)}
        </span>
        <p className="min-w-0 truncate text-lg font-bold">{form.fullName}</p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Input id="fullName" name="fullName" label={t('Full name')} autoComplete="name"
          value={form.fullName} onChange={handleChange} error={errors.fullName} />
        <Input id="email" label={t('Email')} type="email" value={profile.email || ''} readOnly />
        <Input id="phone" name="phone" label={t('Phone')} type="tel" prefix="+961" autoComplete="tel-national"
          value={form.phone} onChange={handleChange} error={errors.phone} />
        <Select id="gender" name="gender" label={t('Gender')} options={GENDERS}
          value={form.gender} onChange={handleChange} error={errors.gender} />
        <Select id="university" name="university" label={t('University')} className="sm:col-span-2"
          options={universities.map((item) => ({ value: item._id, label: item.name }))}
          value={form.university} onChange={handleChange} error={errors.university} />
        <Input id="major" name="major" label={t('Major')}
          value={form.major} onChange={handleChange} error={errors.major} />
        <Select id="year" name="year" label={t('Year of study')} options={STUDY_YEARS}
          value={form.year} onChange={handleChange} error={errors.year} />
      </div>

      <Button type="submit" isLoading={isLoading}>{isLoading ? t('Saving...') : t('Save personal info')}</Button>
    </form>
  )
}

export default PersonalInfo
