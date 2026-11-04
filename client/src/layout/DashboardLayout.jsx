import Sidebar from './Sidebar'

// Sidebar on the left (a top bar with a drawer on phones) and the page content next to it
function DashboardLayout({ children }) {
  return (
    <div className="min-h-screen bg-neutral-50 md:flex">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 py-8 sm:px-8 md:py-10">{children}</main>
    </div>
  )
}

export default DashboardLayout
