import { Router } from 'express'
import * as ownerController from '../controllers/owner.controller.js'
import { auth } from '../middleware/auth.js'
import { requireRole } from '../middleware/requireRole.js'
import { validate } from '../middleware/validate.js'
import { replyRules } from './owner.rules.js'

const router = Router()

// Only the owner of the reviewed listing can reply (the service checks that)
router.use(auth, requireRole('owner'))

router.post('/:id/reply', replyRules, validate, ownerController.createReply)
router.put('/:id/reply', replyRules, validate, ownerController.updateReply)

export default router
