import { Link } from 'react-router-dom'
import { Phone } from 'lucide-react'

// Once the owner accepts, the student can call them and review the dorm
function AcceptedInfo({ dorm }) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-neutral-200 p-4">
      <a href={`tel:${dorm.owner.phone}`} className="flex items-center gap-2 rounded-lg text-sm font-semibold hover:underline">
        <Phone size={16} aria-hidden="true" />
        Owner&apos;s phone: {dorm.owner.phone}
      </a>
      <Link to={`/dorms/${dorm._id}/review`} className="rounded-lg bg-black px-4 py-2.5 text-sm font-semibold text-white hover:bg-neutral-800">Write a review</Link>
    </div>
  )
}

export default AcceptedInfo
