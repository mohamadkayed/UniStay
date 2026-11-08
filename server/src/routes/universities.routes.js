import { Router } from 'express'
import { listUniversities } from '../controllers/universities.controller.js'

const router = Router()

router.get('/', listUniversities)

export default router
