import { createContext, useState } from 'react'

// eslint-disable-next-line react-refresh/only-export-components
export const AuthContext = createContext(null)

// Read the saved user safely (the saved text could be broken)
function getSavedUser() {
  try {
    return JSON.parse(localStorage.getItem('user'))
  } catch {
    return null
  }
}

// Holds who is logged in. The token and user are also saved in localStorage, so a refresh keeps the login.
export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem('token'))
  // Passing the function (not its result) means it runs only once, on the first render
  const [user, setUser] = useState(getSavedUser)
  // Unread notifications of this user. Kept here because the Navbar bell and the
  // Notifications page both need it, and it belongs to the logged-in user (reset on logout).
  const [unreadCount, setUnreadCount] = useState(0)

  const login = (newToken, newUser) => {
    localStorage.setItem('token', newToken)
    localStorage.setItem('user', JSON.stringify(newUser))
    setToken(newToken)
    setUser(newUser)
  }

  // Changes some fields of the logged-in user, e.g. after saving the profile
  const updateUser = (changes) => {
    const newUser = { ...user, ...changes }
    localStorage.setItem('user', JSON.stringify(newUser))
    setUser(newUser)
  }

  const logout = () => {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    setToken(null)
    setUser(null)
    setUnreadCount(0)
  }

  // Everything inside "value" can be read by any component with useAuth()
  return (
    <AuthContext.Provider value={{ user, token, login, logout, updateUser, unreadCount, setUnreadCount }}>
      {children}
    </AuthContext.Provider>
  )
}
