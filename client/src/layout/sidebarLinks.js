import { BadgeCheck, Bell, Building2, Bus, Calculator, ClipboardList, Clock, Database, Flag, Heart, MessageSquare, PlusCircle, Scale, ScrollText, Search, Sparkles, Star, UserRound, Users } from 'lucide-react'
import { ROLES } from '../utils/constants'

// The sidebar links of each role (the Dashboard link is added first by the Sidebar itself).
// badgeLabel: what a screen reader says after the badge number, e.g. "3 waiting".
// matchChildren: the link stays active on its child pages too (/admin/moderation/123).
export const SIDEBAR_LINKS = {
  [ROLES.STUDENT]: [
    { label: 'Search dorms', to: '/search', Icon: Search },
    { label: 'Recommendations', to: '/student/recommendations', Icon: Sparkles },
    { label: 'Wishlist', to: '/student/wishlist', Icon: Heart },
    { label: 'Compare', to: '/compare', Icon: Scale },
    { label: 'Requests', to: '/student/requests', Icon: MessageSquare },
    { label: 'Roommates', to: '/roommates', Icon: Users },
    { label: 'Calculator', to: '/calculator', Icon: Calculator },
    { label: 'Commute', to: '/commute', Icon: Bus },
    { label: 'Notifications', to: '/notifications', Icon: Bell, badgeLabel: 'unread' },
    { label: 'Profile', to: '/student/profile', Icon: UserRound },
  ],
  [ROLES.OWNER]: [
    { label: 'My listings', to: '/owner/listings', Icon: Building2 },
    { label: 'Add listing', to: '/owner/listings/new', Icon: PlusCircle },
    { label: 'Inquiries', to: '/owner/requests', Icon: MessageSquare },
    { label: 'Reviews', to: '/owner/reviews', Icon: Star },
    { label: 'Notifications', to: '/notifications', Icon: Bell, badgeLabel: 'unread' },
    { label: 'Profile', to: '/owner/profile', Icon: UserRound },
  ],
  [ROLES.ADMIN]: [
    { label: 'Users', to: '/admin/users', Icon: Users },
    { label: 'Owner verification', to: '/admin/verifications', Icon: BadgeCheck, badgeLabel: 'waiting' },
    { label: 'Moderation queue', to: '/admin/moderation', Icon: ClipboardList, badgeLabel: 'waiting', matchChildren: true },
    { label: 'Stale listings', to: '/admin/stale', Icon: Clock, badgeLabel: 'stale' },
    { label: 'Reports', to: '/admin/reports', Icon: Flag, badgeLabel: 'open', matchChildren: true },
    { label: 'Reviews', to: '/admin/reviews', Icon: Star },
    { label: 'Platform data', to: '/admin/platform-data', Icon: Database },
    { label: 'Activity log', to: '/admin/logs', Icon: ScrollText },
  ],
}

// The admin pages, for the routes. Each one is a placeholder until its screen is built.
export const ADMIN_PAGES = SIDEBAR_LINKS[ROLES.ADMIN].map((link) => ({ path: link.to, title: link.label }))
