import { useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import useAuth from './useAuth'
import useFetch from './useFetch'
import { getSavedDorms, toggleSaveDorm } from '../services/userService'
import { ROLES } from '../utils/constants'
import { getErrorMessage } from '../utils/getErrorMessage'
import { t } from '../utils/i18n'

// Everything the heart (save) button on a dorm card needs, shared by the landing and search pages
function useSavedDorms() {
  const navigate = useNavigate()
  const location = useLocation()
  const { user } = useAuth()
  const isStudent = user?.role === ROLES.STUDENT

  // Only students have saved dorms; for everyone else start with an empty list
  const { data: savedDorms } = useFetch(() => (isStudent ? getSavedDorms() : Promise.resolve([])), [isStudent])
  // Saves/unsaves done on this page: { dormId: true/false }. They win over the list loaded above.
  const [changes, setChanges] = useState({})
  const [saveError, setSaveError] = useState('')

  const isSaved = (dormId) => {
    if (dormId in changes) return changes[dormId]
    return (savedDorms || []).some((dorm) => dorm._id === dormId)
  }

  const toggleSave = async (dormId) => {
    // A guest who clicks the heart is sent to log in first
    if (!user) {
      navigate('/login', { state: { from: location.pathname + location.search } }) // come back here after login
      return
    }
    setSaveError('')
    try {
      const result = await toggleSaveDorm(dormId) // the server answers { saved: true/false }
      setChanges({ ...changes, [dormId]: result.saved })
    } catch (error) {
      setSaveError(getErrorMessage(error, t('Could not save this dorm. Please try again.')))
    }
  }

  return {
    // Visitors see the heart (it sends them to log in); owners and admins can't save dorms
    canSave: !user || isStudent,
    isSaved,
    toggleSave,
    saveError,
  }
}

export default useSavedDorms
