import { Router } from 'express'
import { register, login, getMe } from '../controllers/auth.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'

const router = Router()

// Public routes - no authentication required.
router.post('/register', register)
router.post('/login', login)

// Protected route - requires a valid Bearer token.
router.get('/me', authenticate, getMe)

export default router
