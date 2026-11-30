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
import { t } from '../../../utils/i18n'

const MAX_BIO_LENGTH = 300

// Returns an object with one message for each wrong field (empty object = all good)
function validate(form) {
  const errors = {}
  if (Number(form.budget) <= 0) errors.budget = t('Enter a budget above 0')
  if (!form.moveInDate) errors.moveInDate = t('Choose a move-in date')
  else if (form.moveInDate < getTodayText()) errors.moveInDate = t('The move-in date cannot be in the past')
  if (!form.sleepSchedule) errors.sleepSchedule = t('Choose your sleep schedule')
  if (!form.cleanliness) errors.cleanliness = t('Rate your cleanliness')
  if (!form.studyHabits) errors.studyHabits = t('Choose your study habits')
  return errors
}

// roommateProfile can be missing for a new student
function RoommateProfile({ roommateProfile = {} }) {
  // Numbers become text here (String(...)) because inputs always work with text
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
      // Back to a number before sending, and trim the extra spaces of the bio
      await updateRoommateProfile({ ...form, budget: Number(form.budget), bio: form.bio.trim() })
      setSuccessMessage(t('Your roommate profile was saved.'))
    } catch (error) {
      setErrorMessage(getErrorMessage(error, t('Could not save your roommate profile. Please try again.')))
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
          <span className="block text-sm font-semibold">{t('I\'m looking for a roommate')}</span>
          <span className="block text-sm text-neutral-500">{t('Students of the same gender can see your profile and send you a request.')}</span>
        </span>
        {/* A real checkbox, drawn as a switch: "peer-checked" styles the track when the checkbox is on */}
        <input type="checkbox" role="switch" name="lookingForRoommate" checked={form.lookingForRoommate} onChange={handleChange} className="peer sr-only" />
        <span className={[
          'relative',                          // Position relative to itself, so children can be placed inside
          'h-7',                               // Height: 1.75rem
          'w-12',                              // Width: 3rem
          'shrink-0',                          // Never shrink
          'rounded-full',                      // Fully round, like a circle or pill
          'bg-neutral-300',                    // Light gray background
          'transition-colors',                 // Animate color changes
          'peer-checked:bg-black',             // When the checkbox is checked: black background
          'peer-focus-visible:ring-2',         // When the checkbox is focused by keyboard: 2px ring around it
          'peer-focus-visible:ring-black',     // When the checkbox is focused by keyboard: black ring
          'peer-focus-visible:ring-offset-2',  // When the checkbox is focused by keyboard: gap between the element and its ring
          'after:absolute',                    // Place the dot freely inside the switch
          'after:start-1',                      // On the extra piece: distance from the left: 0.25rem
          'after:top-1',                       // On the extra piece: distance from the top: 0.25rem
          'after:h-5',                         // On the extra piece: height: 1.25rem
          'after:w-5',                         // On the extra piece: width: 1.25rem
          'after:rounded-full',                // Make the dot round
          'after:bg-white',                    // On the extra piece: white background
          'after:transition-transform',        // On the extra piece: animate movement
          'peer-checked:after:translate-x-5',  // Slide the dot to the right
          'rtl:peer-checked:after:-translate-x-5',  // Arabic pages: slide it to the left
        ].join(' ')} aria-hidden="true" />
      </label>

      {/* A disabled fieldset disables every input inside it */}
      <fieldset disabled={!form.lookingForRoommate} className="space-y-5 disabled:opacity-60">
        <div className="grid gap-5 sm:grid-cols-2">
          <Input id="roommateBudget" name="budget" label={t('Budget ($ / month)')} type="number" min="1"
            value={form.budget} onChange={handleChange} error={errors.budget} />
          <Input id="moveInDate" name="moveInDate" label={t('Move-in date')} type="date" min={getTodayText()}
            value={form.moveInDate} onChange={handleChange} error={errors.moveInDate} />
          <Select id="sleepSchedule" name="sleepSchedule" label={t('Sleep schedule')} options={SLEEP_SCHEDULES}
            value={form.sleepSchedule} onChange={handleChange} error={errors.sleepSchedule} />
          <Select id="studyHabits" name="studyHabits" label={t('Study habits')} options={STUDY_HABITS}
            value={form.studyHabits} onChange={handleChange} error={errors.studyHabits} />
        </div>

        <StarRating label={t('Cleanliness (1 = relaxed, 5 = very tidy)')} name="cleanliness" size={24} value={form.cleanliness}
          onChange={(cleanliness) => setForm({ ...form, cleanliness })} error={errors.cleanliness} />

        <div className="space-y-2 text-sm text-neutral-700">
          <label className="flex items-center gap-2">
            <input type="checkbox" name="smoking" checked={form.smoking} onChange={handleChange} className="h-4 w-4 accent-black" />
           {t('I smoke')}
          </label>
          <label className="flex items-center gap-2">
            <input type="checkbox" name="guests" checked={form.guests} onChange={handleChange} className="h-4 w-4 accent-black" />
           {t('I\'m fine with guests at home')}
          </label>
        </div>

        <div>
          <label htmlFor="bio" className="mb-1.5 block text-sm font-medium">{t('Short bio')}</label>
          <textarea id="bio" name="bio" rows={4} maxLength={MAX_BIO_LENGTH} value={form.bio} onChange={handleChange}
            className={[
              'w-full',                       // Full width
              'rounded-lg',                   // Rounded corners
              'border',                       // 1px border on all sides
              'border-neutral-300',           // Light gray border
              'px-3',                         // Space inside, left and right: 0.75rem
              'py-2.5',                       // Space inside, top and bottom: 0.625rem
              'text-sm',                      // Small text
              'focus:outline-none',           // Remove the default outline
              'focus:ring-2',                 // When focused: 2px ring around it
              'focus:ring-black',             // When focused: black ring
              'disabled:cursor-not-allowed',  // When disabled: show the "not allowed" mouse pointer
              'disabled:bg-neutral-100',      // When disabled: light gray background
              'disabled:text-neutral-500',    // When disabled: medium gray text
            ].join(' ')} />
          <p className="mt-1 text-end text-xs text-neutral-500">{form.bio.length} / {MAX_BIO_LENGTH}</p>
        </div>
      </fieldset>

      <Button type="submit" isLoading={isLoading}>{isLoading ? t('Saving...') : t('Save roommate profile')}</Button>
    </form>
  )
}

export default RoommateProfile
