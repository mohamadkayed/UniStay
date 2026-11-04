import api from './api'
import { AUTH_ENDPOINTS } from './endpoints'

// Each function returns the response body (response.data)

export async function register({ fullName, email, phone, password, role, gender }) {
  const response = await api.post(AUTH_ENDPOINTS.REGISTER, { fullName, email, phone, password, role, gender })
  return response.data
}

export async function verifyEmail(token) {
  const response = await api.get(AUTH_ENDPOINTS.VERIFY_EMAIL(token))
  return response.data
}

export async function resendVerification(email) {
  const response = await api.post(AUTH_ENDPOINTS.RESEND_VERIFICATION, { email })
  return response.data
}

// Resolves to { token, user }
export async function login({ email, password }) {
  const response = await api.post(AUTH_ENDPOINTS.LOGIN, { email, password })
  return response.data
}

export async function forgotPassword(email) {
  const response = await api.post(AUTH_ENDPOINTS.FORGOT_PASSWORD, { email })
  return response.data
}

export async function resetPassword(token, password) {
  const response = await api.post(AUTH_ENDPOINTS.RESET_PASSWORD(token), { password })
  return response.data
}

export async function getMe() {
  const response = await api.get(AUTH_ENDPOINTS.ME)
  return response.data
}
