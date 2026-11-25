import { useState } from 'react'
import Alert from '../../components/ui/Alert'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import useAuth from '../../hooks/useAuth'
import { updateOwnerProfile } from '../../services/userService'
import { OWNER_PROFILE_LIMITS } from '../../utils/constants'
import { getErrorMessage } from '../../utils/getErrorMessage'
import { isValidLebanesePhone } from '../../utils/validators'
import OwnerCard from '../dorms/OwnerCard'
import OwnerBioField from './OwnerBioField'

function validate(form) {
  const errors = {}
  if (form.fullName.length < 3) errors.fullName = 'Enter your full name'
  if (!isValidLebanesePhone(form.phone)) errors.phone = 'Enter an 8-digit Lebanese number'
  if (form.bio.length > OWNER_PROFILE_LIMITS.BIO) errors.bio = `Keep your bio under ${OWNER_PROFILE_LIMITS.BIO} characters`
  if (form.contactHours.length > OWNER_PROFILE_LIMITS.CONTACT_HOURS) errors.contactHours = `Keep it under ${OWNER_PROFILE_LIMITS.CONTACT_HOURS} characters`
  return errors
}

// The form on the left, and on the right the card students see on each listing.
// The card reads the form values, so it changes while the owner types.
function OwnerPersonalInfo({ profile }) {
  const { updateUser } = useAuth() // the sidebar shows the name from AuthContext
  const [form, setForm] = useState({
    fullName: profile.fullName || '',
    phone: profile.phone || '',
    bio: profile.bio || '',
    contactHours: profile.contactHours || '',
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
    const cleanForm = {
      fullName: form.fullName.trim(),
      phone: form.phone.replace(/\s/g, ''),
      bio: form.bio.trim(),
      contactHours: form.contactHours.trim(),
    }
    const formErrors = validate(cleanForm)
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      const saved = await updateOwnerProfile(cleanForm)
      updateUser({ fullName: saved.fullName })
      setSuccessMessage('Your profile was saved.')
    } catch (error) {
      // A 400 from the server can name the fields that are wrong
      setErrors(error.response?.data?.errors || {})
      setErrorMessage(getErrorMessage(error, 'Could not save your profile. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
        {successMessage && <Alert type="success">{successMessage}</Alert>}
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}

        <div className="grid gap-5 sm:grid-cols-2">
          <Input id="fullName" name="fullName" label="Full name" autoComplete="name"
            value={form.fullName} onChange={handleChange} error={errors.fullName} />
          <Input id="email" label="Email" type="email" value={profile.email || ''} readOnly />
          <Input id="phone" name="phone" label="Phone" type="tel" prefix="+961" autoComplete="tel-national"
            value={form.phone} onChange={handleChange} error={errors.phone} />
          <Input id="contactHours" name="contactHours" label="Contact hours" placeholder="Mon–Fri, 9 AM – 6 PM"
            maxLength={OWNER_PROFILE_LIMITS.CONTACT_HOURS} value={form.contactHours} onChange={handleChange} error={errors.contactHours} />
        </div>

        <OwnerBioField value={form.bio} onChange={handleChange} error={errors.bio} />

        <Button type="submit" isLoading={isLoading}>{isLoading ? 'Saving...' : 'Save profile'}</Button>
      </form>

      <aside className="space-y-3">
        <h2 className="text-sm font-semibold text-neutral-600">How students see you</h2>
        {/* The same card as on DormDetails. Your phone is not on it: students get it only after you accept a request. */}
        <OwnerCard owner={{ ...form, isVerified: profile.isVerified, createdAt: profile.createdAt }} />
        <p className="text-xs text-neutral-500">Your phone number is shared only after you accept a student&apos;s request.</p>
      </aside>
    </div>
  )
}

export default OwnerPersonalInfo
