import axios from 'axios'
import { LANGUAGE } from '../utils/i18n'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
})

// Send the saved token with every request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token')
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  // The chosen language, so the server answers its errors and notifications in it
  config.headers['Accept-Language'] = LANGUAGE
  return config
})

// A logged-in user getting 401 means the token expired or the account is gone.
// Without this the pages would show an error forever, because the saved login still looks valid.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401 && localStorage.getItem('token')) {
      localStorage.removeItem('token')
      localStorage.removeItem('user')
      window.location.assign('/login')
    }
    return Promise.reject(error)
  },
)

export default api
