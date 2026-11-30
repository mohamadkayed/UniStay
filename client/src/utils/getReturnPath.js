import { DASHBOARD_PATHS } from './constants'

// Where to go after logging in: back to the page that sent the user to /login (e.g. a dorm),
// otherwise their dashboard. Only paths inside this site ("/..."), never another website ("//evil.com").
// A page from another role's area is skipped: when an owner logs out, /login remembers their page,
// and the next person to log in on that computer (e.g. an admin) must not be sent there.
export function getReturnPath(locationState, role) {
  const from = locationState?.from
  const isSitePath = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//')
  const isOtherRolesPage = Object.entries(DASHBOARD_PATHS).some(([otherRole, area]) => otherRole !== role && from?.startsWith(area))
  return isSitePath && !isOtherRolesPage ? from : DASHBOARD_PATHS[role]
}
