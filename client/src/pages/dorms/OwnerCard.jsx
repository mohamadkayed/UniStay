import { BadgeCheck } from 'lucide-react'
import { formatMonthYear } from '../../utils/formatDate'
import { getInitials } from '../../utils/getInitials'

function OwnerCard({ owner }) {
  return (
    <section className="flex items-center gap-4 rounded-xl border border-neutral-200 bg-white p-5">
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-neutral-100 font-bold" aria-hidden="true">
        {getInitials(owner.fullName)}
      </span>
      <div>
        <p className="font-semibold">{owner.fullName}</p>
        {owner.isVerified ? (
          <p className="flex items-center gap-1 text-sm font-medium text-neutral-700">
            <BadgeCheck size={15} aria-hidden="true" />
            Verified owner
          </p>
        ) : (
          <p className="text-sm text-neutral-500">Not verified yet</p>
        )}
        {owner.createdAt && <p className="text-sm text-neutral-500">Member since {formatMonthYear(owner.createdAt)}</p>}
      </div>
    </section>
  )
}

export default OwnerCard
