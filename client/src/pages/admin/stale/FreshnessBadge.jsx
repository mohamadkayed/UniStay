import Badge from '../../../components/ui/Badge'
import { t } from '../../../utils/i18n'

// The status of one row. A manual hide wins: the listing stays hidden even if the owner confirms.
function FreshnessBadge({ listing }) {
  if (listing.isHidden) return <Badge variant="neutral">{t('Manually hidden')}</Badge>
  if (listing.freshness === 'auto_hidden') return <Badge variant="danger">{t('Auto-hidden')}</Badge>
  if (listing.freshness === 'warning') return <Badge variant="warning">{t('Warning')}</Badge>
  return <Badge variant="success">{t('Fresh')}</Badge>
}

// Days since the owner confirmed: orange from staleDays, red from hideDays. null = never confirmed.
export function DaysSinceConfirmed({ days, rules }) {
  if (days === null) return <span className="font-semibold text-red-700">{t('Never')}</span>
  let color = 'text-neutral-700'
  if (days >= rules.hideDays) color = 'font-semibold text-red-700'
  else if (days >= rules.staleDays) color = 'font-semibold text-amber-700'
  return <span className={`whitespace-nowrap ${color}`}>{t('{0} days', [days])}</span>
}

export default FreshnessBadge
