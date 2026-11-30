import { formatMinutes } from '../../../utils/commute'
import { t } from '../../../utils/i18n'

function CommuteTimeBars({ rows }) {
  const longestMinutes = Math.max(...rows.map((row) => row.bestOption.minutes))

  return (
    <section className="rounded-xl border border-neutral-200 bg-white p-5 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-xl font-bold">{t('Time to campus · best option')}</h2>
        <p className="text-xs font-semibold text-neutral-500">{t('Estimated time, one way')}</p>
      </div>

      <ul className="mt-5 space-y-4 text-sm">
        {rows.map((row) => (
          <li key={row.dorm._id} className="sm:flex sm:items-center sm:gap-4">
            <p className="font-medium sm:w-56 sm:shrink-0">{row.dorm.title}</p>
            <div className="mt-1 flex flex-1 items-center gap-3 sm:mt-0">
              <div className="h-6 flex-1 overflow-hidden rounded-lg bg-neutral-100" aria-hidden="true">
                <div className="h-full rounded-lg bg-black" style={{ width: `${(row.bestOption.minutes / longestMinutes) * 100}%` }} />
              </div>
              <p className="w-20 shrink-0 text-end font-semibold">{formatMinutes(row.bestOption.minutes)}</p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

export default CommuteTimeBars
