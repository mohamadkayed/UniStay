import { useState } from 'react'
import Alert from '../../../components/ui/Alert'
import Button from '../../../components/ui/Button'
import Input from '../../../components/ui/Input'
import Modal from '../../../components/ui/Modal'
import { createUniversity, updateUniversity } from '../../../services/adminService'
import { getErrorMessage } from '../../../utils/getErrorMessage'

// The same rules as the server (admin.rules.js)
function validateUniversity({ name, shortName }) {
  const errors = {}
  if (name.trim().length < 3) errors.name = 'Enter the university name (at least 3 characters)'
  if (!/^[A-Za-z]{2,10}$/.test(shortName.trim())) errors.shortName = '2 to 10 letters, e.g. LIU'
  return errors
}

// Add a university (university = null) or edit one. The location lives on its campuses, not here.
function UniversityModal({ university, onClose, onDone }) {
  const isEditing = Boolean(university)
  const [form, setForm] = useState({ name: university?.name || '', shortName: university?.shortName || '' })
  const [errors, setErrors] = useState({})
  const [errorMessage, setErrorMessage] = useState('')
  const [isLoading, setIsLoading] = useState(false)

  const handleChange = (event) => setForm({ ...form, [event.target.name]: event.target.value })

  const handleSubmit = async (event) => {
    event.preventDefault()
    setErrorMessage('')
    const newErrors = validateUniversity(form)
    setErrors(newErrors)
    if (Object.keys(newErrors).length > 0) return

    setIsLoading(true)
    const body = { name: form.name.trim(), shortName: form.shortName.trim().toUpperCase() }
    try {
      if (isEditing) await updateUniversity(university._id, { ...body, isActive: university.isActive })
      else await createUniversity(body)
      onDone(isEditing ? `${body.name} was saved.` : `${body.name} was added. Add a campus so students can choose it.`)
    } catch (error) {
      // 409 = the name or short name is taken: the server says which field
      setErrors(error.response?.data?.errors || {})
      setErrorMessage(getErrorMessage(error, 'Could not save the university. Please try again.'))
      setIsLoading(false)
    }
  }

  return (
    <Modal isOpen onClose={onClose} title={isEditing ? `Edit ${university.shortName}` : 'Add a university'}>
      <form onSubmit={handleSubmit} noValidate className="space-y-4">
        {errorMessage && <Alert type="error">{errorMessage}</Alert>}
        <Input id="universityName" name="name" label="Full name" value={form.name} onChange={handleChange} error={errors.name}
          placeholder="e.g. Lebanese International University" maxLength={100} />
        <Input id="universityShortName" name="shortName" label="Short name" value={form.shortName} onChange={handleChange}
          error={errors.shortName} placeholder="e.g. LIU" maxLength={10} />
        <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <Button variant="secondary" onClick={onClose} disabled={isLoading}>Cancel</Button>
          <Button type="submit" isLoading={isLoading}>{isLoading ? 'Saving...' : isEditing ? 'Save' : 'Add university'}</Button>
        </div>
      </form>
    </Modal>
  )
}

export default UniversityModal
