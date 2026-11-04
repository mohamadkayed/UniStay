import { Check, Minus } from 'lucide-react'

// The two lists come from calculateMatchScore in utils/matchScore.js
function MatchLists({ matches, differences }) {
  return (
    <section className="grid gap-6 rounded-xl border border-neutral-200 bg-white p-5 sm:grid-cols-2 sm:p-6">
      <div>
        <h2 className="text-xl font-bold">You both…</h2>
        {matches.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">Nothing in common yet.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm">
            {matches.map((match) => (
              <li key={match} className="flex items-start gap-2"><Check size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{match}</li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h2 className="text-xl font-bold">Differences</h2>
        {differences.length === 0 ? (
          <p className="mt-3 text-sm text-neutral-500">No differences found.</p>
        ) : (
          <ul className="mt-3 space-y-2 text-sm text-neutral-700">
            {differences.map((difference) => (
              <li key={difference} className="flex items-start gap-2"><Minus size={16} className="mt-0.5 shrink-0" aria-hidden="true" />{difference}</li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

export default MatchLists
