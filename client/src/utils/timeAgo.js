import { LOCALE, t } from './i18n'
const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// "just now", "5m ago", "2h ago", "3d ago", and the date ("Oct 20") after a week
export function timeAgo(dateString) {
  const difference = Date.now() - new Date(dateString).getTime()

  if (difference < MINUTE) return t('just now')
  if (difference < HOUR) return t('{0}m ago', [Math.floor(difference / MINUTE)])
  if (difference < DAY) return t('{0}h ago', [Math.floor(difference / HOUR)])
  if (difference < 7 * DAY) return t('{0}d ago', [Math.floor(difference / DAY)])
  return new Date(dateString).toLocaleDateString(LOCALE, { month: 'short', day: 'numeric' })
}

// true if the date is on today's calendar day (used for the "Today" group)
export function isToday(dateString) {
  return new Date(dateString).toDateString() === new Date().toDateString()
}
