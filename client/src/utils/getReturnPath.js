import { DASHBOARD_PATHS } from './constants'

// Where to go after logging in: back to the page that sent the user to /login (e.g. a dorm),
// otherwise their dashboard. Only paths inside this site ("/..."), never another website ("//evil.com").
export function getReturnPath(locationState, role) {
  const from = locationState?.from
  const isSitePath = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
  return isSitePath ? from : DASHBOARD_PATHS[role]
}
