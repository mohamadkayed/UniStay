import { formatMinutes } from '../../../utils/commute'
import { formatPrice } from '../../../utils/formatPrice'
import { t } from '../../../utils/i18n'

const LABEL_CLASSES = 'rounded-full bg-black px-2 py-0.5 text-xs font-semibold text-white'

// One dorm × one transport mode: time and cost. Used by both the table and the phone cards.
function CommuteOption({ option, fastest, cheapest }) {
  const isFastest = option === fastest
  const isCheapest = option === cheapest

  return (
    <div className={`rounded-lg p-2 text-sm ${isFastest || isCheapest ? 'bg-neutral-100' : ''}`}>
      <p className="font-semibold">{formatMinutes(option.minutes)}</p>
      <p className="text-neutral-600">{option.isPractical ? `${formatPrice(option.monthlyCost)} / mo` : t('Too far to walk')}</p>
      {(isFastest || isCheapest) && (
        <div className="mt-1.5 flex flex-wrap gap-1">
          {isFastest && <span className={LABEL_CLASSES}>{t('Fastest')}</span>}
          {isCheapest && <span className={LABEL_CLASSES}>{t('Cheapest')}</span>}
        </div>
      )}
    </div>
  )
}

export default CommuteOption
