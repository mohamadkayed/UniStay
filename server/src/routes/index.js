import { Router } from 'express'
import adminRoutes from './admin.routes.js'
import costRoutes from './cost.routes.js'
import authRoutes from './auth.routes.js'
import listingsRoutes from './listings.routes.js'
import notificationsRoutes from './notifications.routes.js'
import ownerRoutes from './owner.routes.js'
import reportsRoutes from './reports.routes.js'
import requestsRoutes from './requests.routes.js'
import reviewsRoutes from './reviews.routes.js'
import roommatesRoutes from './roommates.routes.js'
import universitiesRoutes from './universities.routes.js'
import usersRoutes from './users.routes.js'

// Every feature's routes get added here
const router = Router()

router.use('/auth', authRoutes)
router.use('/universities', universitiesRoutes)
// The collection is "listings", but the client calls them dorms
router.use('/dorms', listingsRoutes)
router.use('/users', usersRoutes)
router.use('/notifications', notificationsRoutes)
router.use('/requests', requestsRoutes)
router.use('/roommates', roommatesRoutes)
router.use('/reports', reportsRoutes)
router.use('/cost', costRoutes)
router.use('/owner', ownerRoutes)
router.use('/reviews', reviewsRoutes)
router.use('/admin', adminRoutes)

export default router
