const MINUTE = 60 * 1000
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

// "just now", "5m ago", "2h ago", "3d ago", and the date ("Oct 20") after a week
export function timeAgo(dateString) {
  const difference = Date.now() - new Date(dateString).getTime()

  if (difference < MINUTE) return 'just now'
  if (difference < HOUR) return `${Math.floor(difference / MINUTE)}m ago`
  if (difference < DAY) return `${Math.floor(difference / HOUR)}h ago`
  if (difference < 7 * DAY) return `${Math.floor(difference / DAY)}d ago`
  return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}

// true if the date is on today's calendar day (used for the "Today" group)
export function isToday(dateString) {
  return new Date(dateString).toDateString() === new Date().toDateString()
}
