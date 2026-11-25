import { BrowserRouter } from 'react-router-dom'
import ScrollToTop from './components/common/ScrollToTop'
import { AuthProvider } from './context/AuthContext'
import AppRoutes from './routes/AppRoutes'

// The wrappers go from outside to inside: the router (URLs), then the login state, then the pages.
// Every page can use useAuth() because AuthProvider is above AppRoutes.
function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}

export default App
