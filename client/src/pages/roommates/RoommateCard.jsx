import { Link } from 'react-router-dom'
import { STUDY_YEARS } from '../../utils/constants'
import { formatShortDate } from '../../utils/formatDate'
import { formatPrice } from '../../utils/formatPrice'
import { getInitials } from '../../utils/getInitials'

const TOP_TRAITS = 2

// matches come strongest first, so the first two are the top traits. Only the first name is shown, for privacy.
function RoommateCard({ roommate, universityName, score, matches }) {
  const { budget, moveInDate } = roommate.roommateProfile
  const year = STUDY_YEARS.find((item) => item.value === String(roommate.year))

  return (
    <article className="relative flex flex-col gap-4 rounded-xl border border-neutral-200 bg-white p-5 transition-shadow hover:shadow-md">
      <div className="flex items-center gap-3">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl bg-neutral-100 text-lg font-bold" aria-hidden="true">
          {getInitials(roommate.fullName)}
        </span>
        <div className="min-w-0 flex-1">
          <h2 className="text-lg font-bold">
            {/* after:inset-0 stretches the link over the whole card */}
            <Link to={`/roommates/${roommate._id}`} className="after:absolute after:inset-0 hover:underline">{roommate.fullName.split(' ')[0]}</Link>
          </h2>
          <p className="text-sm text-neutral-500">{universityName}</p>
        </div>
        <span className="shrink-0 rounded-full bg-black px-3 py-1 text-xs font-semibold text-white">{score}% match</span>
      </div>

      <p className="text-sm text-neutral-700">{roommate.major} · {year?.label || `Year ${roommate.year}`}</p>

      {matches.length > 0 && (
        <ul className="flex flex-wrap gap-1.5">
          {matches.slice(0, TOP_TRAITS).map((trait) => (
            <li key={trait} className="rounded-full bg-neutral-100 px-2.5 py-1 text-xs font-medium text-neutral-700">{trait}</li>
          ))}
        </ul>
      )}

      <dl className="mt-auto grid grid-cols-2 gap-3 border-t border-neutral-100 pt-4 text-sm">
        <div>
          <dt className="text-xs font-medium text-neutral-500">Budget</dt>
          <dd className="font-semibold">{formatPrice(budget)} / month</dd>
        </div>
        <div>
          <dt className="text-xs font-medium text-neutral-500">Move-in date</dt>
          <dd className="font-semibold">{formatShortDate(moveInDate)}</dd>
        </div>
      </dl>
    </article>
  )
}

export default RoommateCard
