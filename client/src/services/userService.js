import api from './api'
import { SAVED_ENDPOINTS, USER_ENDPOINTS } from './endpoints'

// Resolves to the logged-in user's profile, with preferences and roommateProfile
export async function getProfile() {
  const response = await api.get(USER_ENDPOINTS.PROFILE)
  return response.data
}

export async function updateProfile({ fullName, phone, university, major, year, gender }) {
  const profile = { fullName, phone, university, major, year, gender }
  const response = await api.put(USER_ENDPOINTS.PROFILE, profile)
  return response.data
}

// The same endpoint as a student, with the owner's fields. The server refuses student fields from an owner.
export async function updateOwnerProfile({ fullName, phone, bio, contactHours }) {
  const response = await api.put(USER_ENDPOINTS.PROFILE, { fullName, phone, bio, contactHours })
  return response.data
}

export async function updatePreferences({ maxBudget, roomTypes, cities, amenities, transportMode }) {
  const preferences = { maxBudget, roomTypes, cities, amenities, transportMode }
  const response = await api.put(USER_ENDPOINTS.PREFERENCES, preferences)
  return response.data
}

export async function updateRoommateProfile({ lookingForRoommate, budget, moveInDate, sleepSchedule, cleanliness, smoking, guests, studyHabits, bio }) {
  const roommateProfile = { lookingForRoommate, budget, moveInDate, sleepSchedule, cleanliness, smoking, guests, studyHabits, bio }
  const response = await api.put(USER_ENDPOINTS.ROOMMATE_PROFILE, roommateProfile)
  return response.data
}

export async function changePassword({ currentPassword, newPassword }) {
  const response = await api.put(USER_ENDPOINTS.PASSWORD, { currentPassword, newPassword })
  return response.data
}

// Saves the dorm, or unsaves it if it was already saved. Resolves to { saved: true/false }
export async function toggleSaveDorm(dormId) {
  const response = await api.post(SAVED_ENDPOINTS.TOGGLE(dormId))
  return response.data
}

// Resolves to the list of dorms the student saved, in the order they were saved (oldest first)
export async function getSavedDorms() {
  const response = await api.get(SAVED_ENDPOINTS.LIST)
  return response.data
}
