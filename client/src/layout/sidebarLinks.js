import { BadgeCheck, Bell, Building2, Bus, Calculator, ClipboardList, Clock, Database, Flag, Heart, MessageSquare, PlusCircle, Scale, ScrollText, Search, Sparkles, Star, UserRound, Users } from 'lucide-react'
import { ROLES } from '../utils/constants'
import { t } from '../utils/i18n'

// The sidebar links of each role (the Dashboard link is added first by the Sidebar itself).
// badgeLabel: what a screen reader says after the badge number, e.g. "3 waiting".
// matchChildren: the link stays active on its child pages too (/admin/moderation/123).
export const SIDEBAR_LINKS = {
  [ROLES.STUDENT]: [
    { label: t('Search dorms'), to: '/search', Icon: Search },
    { label: t('Recommendations'), to: '/student/recommendations', Icon: Sparkles },
    { label: t('Wishlist'), to: '/student/wishlist', Icon: Heart },
    { label: t('Compare'), to: '/compare', Icon: Scale },
    { label: t('Requests'), to: '/student/requests', Icon: MessageSquare },
    { label: t('Roommates'), to: '/roommates', Icon: Users },
    { label: t('Calculator'), to: '/calculator', Icon: Calculator },
    { label: t('Commute'), to: '/commute', Icon: Bus },
    { label: t('Notifications'), to: '/notifications', Icon: Bell, badgeLabel: t('unread') },
    { label: t('Profile'), to: '/student/profile', Icon: UserRound },
  ],
  [ROLES.OWNER]: [
    { label: t('My listings'), to: '/owner/listings', Icon: Building2 },
    { label: t('Add listing'), to: '/owner/listings/new', Icon: PlusCircle },
    { label: t('Inquiries'), to: '/owner/requests', Icon: MessageSquare },
    { label: t('Reviews'), to: '/owner/reviews', Icon: Star },
    { label: t('Notifications'), to: '/notifications', Icon: Bell, badgeLabel: t('unread') },
    { label: t('Profile'), to: '/owner/profile', Icon: UserRound },
  ],
  [ROLES.ADMIN]: [
    { label: t('Users'), to: '/admin/users', Icon: Users },
    { label: t('Owner verification'), to: '/admin/verifications', Icon: BadgeCheck, badgeLabel: t('waiting') },
    { label: t('Moderation queue'), to: '/admin/moderation', Icon: ClipboardList, badgeLabel: t('waiting'), matchChildren: true },
    { label: t('Stale listings'), to: '/admin/stale', Icon: Clock, badgeLabel: t('stale') },
    { label: t('Reports'), to: '/admin/reports', Icon: Flag, badgeLabel: t('open'), matchChildren: true },
    { label: t('Reviews'), to: '/admin/reviews', Icon: Star },
    { label: t('Platform data'), to: '/admin/platform-data', Icon: Database },
    { label: t('Activity log'), to: '/admin/logs', Icon: ScrollText },
  ],
}
