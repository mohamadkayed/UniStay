import { LOG_ACTIONS } from '../../../utils/constants'
import { t } from '../../../utils/i18n'

// Where each kind of target can be looked at in the admin screens
function targetLink(entry) {
  if (entry.targetType === 'listing') return `/admin/moderation/${entry.targetId}`
  if (entry.targetType === 'user') return `/admin/users?user=${entry.targetId}`
  if (entry.targetType === 'report') return `/admin/reports/${entry.targetId}`
  if (entry.targetType === 'review') return entry.listingId ? `/admin/reviews?listing=${entry.listingId}` : '/admin/reviews'
  if (entry.targetType === 'university' || entry.targetType === 'campus') return '/admin/platform-data'
  return ''
}

// One log entry → the parts of a sentence: "Rana" + "approved listing" + "Hamra Studio", plus the link.
// targetName comes from the server (the name copied when it happened, or the current one).
export function describeLog(entry) {
  const action = LOG_ACTIONS.find((item) => item.value === entry.action)
  return {
    verb: action?.verb || entry.action,
    targetName: entry.targetName || entry.details.title || entry.details.name || '',
    link: targetLink(entry),
  }
}

// The admin's own words, if any: a reason (suspend, hide), a note (reject, resolve) or what changed
export function logDetails(entry) {
  const { reason, note, change, count } = entry.details
  if (reason || note) return `“${reason || note}”`
  if (change) return t('It was {0}.', [change])
  if (count > 1) return t('{0} listings in one reminder.', [count])
  return ''
}
