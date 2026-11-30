import { Suspense } from 'react'
import { Outlet } from 'react-router-dom'
import Loader from '../components/ui/Loader'
import Navbar from './Navbar'
import Footer from './Footer'
import { t } from '../utils/i18n'

// Navbar on top, footer at the bottom. <Outlet /> is where the current page appears.
function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      {/* flex-1 makes the content fill the space, so the footer stays at the bottom */}
      <main className="flex-1">
        {/* While a lazy page downloads, the navbar and footer stay and only this part shows a spinner */}
        <Suspense fallback={<div className="py-32"><Loader size={36} label={t('Loading page')} /></div>}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
    </div>
  )
}

export default MainLayout
