import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { getAdminStats } from '../services/adminService'
import { ROLES } from '../utils/constants'
import useAuth from './useAuth'
import useFetch from './useFetch'

const COUNTS_CHANGED = 'admin-counts-changed'

// An admin page calls this after an action that changes a queue (e.g. verifying an owner),
// so the sidebar badges update right away instead of on the next page change.
// It sends a browser event; the sidebar (below) listens for it. No shared state needed.
export function refreshAdminBadges() {
  window.dispatchEvent(new Event(COUNTS_CHANGED))
}

// The numbers on the admin's sidebar links: how many things are waiting in each queue.
// Returns { '/admin/verifications': 2, '/admin/moderation': 3, ... } — the key is the link's path.
// It asks again on every page change and after refreshAdminBadges(). For others it asks nothing and returns {}.
function useAdminBadges() {
  const { user } = useAuth()
  const { pathname } = useLocation()
  const isAdmin = user?.role === ROLES.ADMIN
  const { data: stats, refetch } = useFetch(() => (isAdmin ? getAdminStats() : Promise.resolve(null)), [isAdmin, pathname])

  useEffect(() => {
    window.addEventListener(COUNTS_CHANGED, refetch)
    // Stop listening when the sidebar goes away (and before listening again with the new refetch)
    return () => window.removeEventListener(COUNTS_CHANGED, refetch)
  }, [refetch])

  // While loading, or if it failed, no badges: better than an error in the sidebar
  if (!stats) return {}
  return {
    '/admin/verifications': stats.pendingVerifications,
    '/admin/moderation': stats.listingsByStatus.pending,
    '/admin/stale': stats.staleListings,
    '/admin/reports': stats.openReports,
  }
}

export default useAdminBadges
