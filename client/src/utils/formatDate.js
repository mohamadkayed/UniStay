import { LOCALE, t } from './i18n'
const MILLISECONDS_PER_DAY = 1000 * 60 * 60 * 24

// How many whole days ago a date was, e.g. getDaysAgo('2026-10-28') on Oct 30 → 2
export function getDaysAgo(dateString) {
  return Math.floor((Date.now() - new Date(dateString).getTime()) / MILLISECONDS_PER_DAY)
}

// "today", "1 day ago", "12 days ago"
export function formatDaysAgo(dateString) {
  const days = getDaysAgo(dateString)
  if (days <= 0) return 'today'
  return days === 1 ? t('1 day ago') : t('{0} days ago', [days])
}

// "2026-10-30": the format a date input uses, so dates can be compared as text.
// The en-CA date format is exactly YYYY-MM-DD, in the user's own time zone.
export function getTodayText() {
  return new Date().toLocaleDateString('en-CA')
}

// "Oct 25, 2026"
export function formatShortDate(dateString) {
  return new Date(dateString).toLocaleDateString(LOCALE, { month: 'short', day: 'numeric', year: 'numeric' })
}

// "March 2024"
export function formatMonthYear(dateString) {
  return new Date(dateString).toLocaleDateString(LOCALE, { month: 'long', year: 'numeric' })
}
