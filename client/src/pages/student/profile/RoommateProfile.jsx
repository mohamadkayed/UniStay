import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Select from '../../../components/ui/Select'
import StarRating from '../../../components/ui/StarRating'
import { updateRoommateProfile } from '../../../services/userService'
import { SLEEP_SCHEDULES, STUDY_HABITS } from '../../../utils/constants'
import { getTodayText } from '../../../utils/formatDate'
import { getErrorMessage } from '../../../utils/getErrorMessage'

const MAX_BIO_LENGTH = 300

function validate(form) {
  const errors = {}
  if (Number(form.budget) <= 0) errors.budget = 'Enter a budget above 0'
  if (!form.moveInDate) errors.moveInDate = 'Choose a move-in date'
  else if (form.moveInDate < getTodayText()) errors.moveInDate = 'The move-in date cannot be in the past'
  if (!form.sleepSchedule) errors.sleepSchedule = 'Choose your sleep schedule'
  if (!form.cleanliness) errors.cleanliness = 'Rate your cleanliness'
  if (!form.studyHabits) errors.studyHabits = 'Choose your study habits'
  return errors
}

// roommateProfile can be missing for a new student
function RoommateProfile({ roommateProfile = {} }) {
  const [form, setForm] = useState({
    lookingForRoommate: roommateProfile.lookingForRoommate || false,
    budget: roommateProfile.budget ? String(roommateProfile.budget) : '',
    moveInDate: roommateProfile.moveInDate || '',
    sleepSchedule: roommateProfile.sleepSchedule || '',
    cleanliness: roommateProfile.cleanliness || 0,
    smoking: roommateProfile.smoking || false,
    guests: roommateProfile.guests || false,
    studyHabits: roommateProfile.studyHabits || '',
    bio: roommateProfile.bio || '',
  })
  const [errors, setErrors] = useState({})
  const [successMessage, setSuccessMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (event) => {
    const { name, value, type, checked } = event.target
    setForm({ ...form, [name]: type === 'checkbox' ? checked : value })
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSuccessMessage('')
    setErrorMessage('')

    // When the toggle is off the fields are disabled, so there is nothing to check
    const formErrors = form.lookingForRoommate ? validate(form) : {}
    setErrors(formErrors)
    if (Object.keys(formErrors).length > 0) return

    setIsLoading(true)
    try {
      await updateRoommateProfile({ ...form, budget: Number(form.budget), bio: form.bio.trim() })
      setSuccessMessage('Your roommate profile was saved.')
    } catch (error) {
      setErrorMessage(getErrorMessage(error, 'Could not save your roommate profile. Please try again.'))
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      {successMessage && <Alert type="success">{successMessage}</Alert>}
      {errorMessage && <Alert type="error">{errorMessage}</Alert>}

      <label className="flex cursor-pointer items-center justify-between gap-4 rounded-lg bg-neutral-50 p-4">
        <span>
          <span className="block text-sm font-semibold">I&apos;m looking for a roommate</span>
          <span className="block text-sm text-neutral-500">Students of the same gender can see your profile and send you a request.</span>
        </span>
        {/* A real checkbox, drawn as a switch: "peer-checked" styles the track when the checkbox is on */}
        <input type="checkbox" role="switch" name="lookingForRoommate" checked={form.lookingForRoommate} onChange={handleChange} className="peer sr-only" />
        <span className="relative h-7 w-12 shrink-0 rounded-full bg-neutral-300 transition-colors peer-checked:bg-black peer-focus-visible:ring-2 peer-focus-visible:ring-black peer-focus-visible:ring-offset-2 after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" aria-hidden="true" />
      </label>

      {/* A disabled fieldset disables every input inside it */}
      <fieldset disabled={!form.lookingForRoommate} className="space-y-5 disabled:opacity-60">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input id="roommateBudget" name="budget" label="Budget ($ / month)" type="number" min="1"
            value={form.budget} onChange={handleChange} error={errors.budget} />
          <Input id="moveInDate" name="moveInDate" label="Move-in date" type="date" min={getTodayText()}
            value={form.moveInDate} onChange={handleChange} error={errors.moveInDate} />
          <Select id="sleepSchedule" name="sleepSchedule" label="Sleep schedule" options={SLEEP_SCHEDULES}
            value={form.sleepSchedule} onChange={handleChange} error={errors.sleepSchedule} />
          <Select id="studyHabits" name="studyHabits" label="Study habits" options={STUDY_HABITS}
            value={form.studyHabits} onChange={handleChange} error={errors.studyHabits} />
        </div>

        <StarRating label="Cleanliness (1 = relaxed, 5 = very tidy)" name="cleanliness" size={24} value={form.cleanliness}
          onChange={(cleanliness) => setForm({ ...form, cleanliness })} error={errors.cleanliness} />

        <div className="space-y-2 text-sm text-neutral-700">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="smoking" checked={form.smoking} onChange={handleChange} className="h-4 w-4 accent-black" />
            I smoke
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="guests" checked={form.guests} onChange={handleChange} className="h-4 w-4 accent-black" />
            I&apos;m fine with guests at home
          </label>
        </div>

        <div>
          <label htmlFor="bio" className="mb-1.5 block text-sm font-medium">Short bio</label>
          <textarea id="bio" name="bio" rows={4} maxLength={MAX_BIO_LENGTH} value={form.bio} onChange={handleChange}
            className="w-full rounded-lg border border-neutral-300 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-black disabled:cursor-not-allowed disabled:bg-neutral-100 disabled:text-neutral-500" />
          <p className="mt-1 text-right text-xs text-neutral-500">{form.bio.length} / {MAX_BIO_LENGTH}</p>
        </div>
      </fieldset>

      <Button type="submit" isLoading={isLoading}>{isLoading ? 'Saving...' : 'Save roommate profile'}</Button>
    </form>
  )
}

export default RoommateProfile
