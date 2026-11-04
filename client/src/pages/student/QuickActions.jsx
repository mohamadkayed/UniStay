import { Link } from 'react-router-dom'
import { Calculator, Search, Users } from 'lucide-react'

const actions = [
  { label: 'Search dorms', to: '/search', Icon: Search },
  { label: 'Cost calculator', to: '/calculator', Icon: Calculator },
  { label: 'Find a roommate', to: '/student/roommates', Icon: Users },
]

function QuickActions() {
  return (
    <section>
      <h2 className="text-xl font-bold">Quick actions</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-3">
        {actions.map((action) => (
          <Link
            key={action.to}
            to={action.to}
            className="flex items-center gap-3 rounded-xl border border-neutral-200 bg-white p-4 text-sm font-semibold hover:bg-neutral-100"
          >
            <action.Icon size={18} aria-hidden="true" />
            {action.label}
          </Link>
        ))}
      </div>
    </section>
  )
}

export default QuickActions
