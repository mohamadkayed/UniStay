import DashboardLayout from '../../layout/DashboardLayout'
import useAuth from '../../hooks/useAuth'

// Temporary dashboard used by student, owner and admin until the real screens are built
function DashboardPlaceholder({ title }) {
  const { user } = useAuth()
  const firstName = user.fullName.split(' ')[0]

  return (
    <DashboardLayout>
      <p className="text-sm font-semibold uppercase tracking-wide text-neutral-500">{title}</p>
      <h1 className="mt-2 text-3xl font-extrabold tracking-tight sm:text-4xl">Welcome, {firstName}</h1>
      <p className="mt-2 text-neutral-600">Your dashboard is coming soon.</p>
    </DashboardLayout>
  )
}

export default DashboardPlaceholder
