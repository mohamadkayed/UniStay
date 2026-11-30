import { TRANSPORT_MODES } from '../../../utils/constants'
import { formatPrice } from '../../../utils/formatPrice'
import CommuteOption from './CommuteOption'
import { t } from '../../../utils/i18n'

// Desktop only. On smaller screens CommuteCards shows the same rows.
function CommuteTable({ rows, fastest, cheapest }) {
  const farthestKm = Math.max(...rows.map((row) => row.distanceKm), 0.1)

  return (
    <section className="hidden overflow-x-auto rounded-xl border border-neutral-200 bg-white lg:block">
      <table className="w-full min-w-[760px] text-start text-sm">
        <caption className="sr-only">{t('Time and monthly cost from each home, for each transport mode')}</caption>
        <thead>
          <tr className="text-xs font-semibold uppercase tracking-wide text-neutral-500">
            <th scope="col" className="px-4 py-3">{t('Home')}</th>
            <th scope="col" className="px-2 py-3">{t('Distance')}</th>
            {TRANSPORT_MODES.map((mode) => <th key={mode.value} scope="col" className="px-4 py-3">{mode.label}</th>)}
            <th scope="col" className="px-4 py-3">{t('Best option')}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.dorm._id} className="border-t border-neutral-200 align-top">
              <th scope="row" className="px-4 py-4">
                <span className="block font-semibold">{row.dorm.title}</span>
                <span className="block font-normal text-neutral-500">{t(row.dorm.location.city)}</span>
              </th>
              <td className="px-2 py-4">
                <span className="font-semibold">{t('{0} km', [row.distanceKm])}</span>
                <div className="mt-2 h-1.5 w-16 overflow-hidden rounded-full bg-neutral-100" aria-hidden="true">
                  <div className="h-full rounded-full bg-neutral-500" style={{ width: `${(row.distanceKm / farthestKm) * 100}%` }} />
                </div>
              </td>
              {row.options.map((option) => (
                <td key={option.mode.value} className="px-2 py-2">
                  <CommuteOption option={option} fastest={fastest} cheapest={cheapest} />
                </td>
              ))}
              <td className="px-4 py-4 font-semibold">{row.bestOption.mode.label} · {formatPrice(row.bestOption.monthlyCost)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}

export default CommuteTable
