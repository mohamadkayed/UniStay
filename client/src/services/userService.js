import api from './api'
import { SAVED_ENDPOINTS, USER_ENDPOINTS } from './endpoints'
import { USE_MOCK, mockError, mockResponse } from './mockApi'
import { mockDorms, mockSavedDormIds, mockStudent, mockStudentPassword } from '../utils/mockData'

// Resolves to the logged-in user's profile, with preferences and roommateProfile
export async function getProfile() {
  if (USE_MOCK) return mockResponse(mockStudent)

  const response = await api.get(USER_ENDPOINTS.PROFILE)
  return response.data
}

export async function updateProfile({ fullName, phone, university, major, year, gender }) {
  const profile = { fullName, phone, university, major, year, gender }
  if (USE_MOCK) {
    Object.assign(mockStudent, profile)
    return mockResponse(mockStudent)
  }

  const response = await api.put(USER_ENDPOINTS.PROFILE, profile)
  return response.data
}

export async function updatePreferences({ maxBudget, roomTypes, cities, amenities, transportMode }) {
  const preferences = { maxBudget, roomTypes, cities, amenities, transportMode }
  if (USE_MOCK) {
    mockStudent.preferences = preferences
    return mockResponse(mockStudent)
  }

  const response = await api.put(USER_ENDPOINTS.PREFERENCES, preferences)
  return response.data
}

export async function updateRoommateProfile({ lookingForRoommate, budget, moveInDate, sleepSchedule, cleanliness, smoking, guests, studyHabits, bio }) {
  const roommateProfile = { lookingForRoommate, budget, moveInDate, sleepSchedule, cleanliness, smoking, guests, studyHabits, bio }
  if (USE_MOCK) {
    mockStudent.roommateProfile = roommateProfile
    return mockResponse(mockStudent)
  }

  const response = await api.put(USER_ENDPOINTS.ROOMMATE_PROFILE, roommateProfile)
  return response.data
}

export async function changePassword({ currentPassword, newPassword }) {
  if (USE_MOCK) {
    if (currentPassword !== mockStudentPassword.current) return mockError(400, 'Your current password is incorrect.')
    mockStudentPassword.current = newPassword
    return mockResponse({ message: 'Password changed.' })
  }

  const response = await api.put(USER_ENDPOINTS.PASSWORD, { currentPassword, newPassword })
  return response.data
}

// Saves the dorm, or unsaves it if it was already saved. Resolves to { saved: true/false }
export async function toggleSaveDorm(dormId) {
  if (USE_MOCK) {
    const index = mockSavedDormIds.indexOf(dormId)
    if (index === -1) mockSavedDormIds.push(dormId)
    else mockSavedDormIds.splice(index, 1)
    return mockResponse({ saved: index === -1 })
  }

  const response = await api.post(SAVED_ENDPOINTS.TOGGLE(dormId))
  return response.data
}

// Resolves to the list of dorms the student saved, in the order they were saved (oldest first)
export async function getSavedDorms() {
  if (USE_MOCK) return mockResponse(mockSavedDormIds.map((dormId) => mockDorms.find((dorm) => dorm._id === dormId)))

  const response = await api.get(SAVED_ENDPOINTS.LIST)
  return response.data
}
