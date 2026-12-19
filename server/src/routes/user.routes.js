import { Router } from 'express'
import {
  getProfile,
  updateProfile,
  changePassword,
} from '../controllers/user.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'

const router = Router()

// Every user route requires a valid Bearer token.
router.use(authenticate)

router.route('/profile').get(getProfile).put(updateProfile)

router.patch('/change-password', changePassword)

export default router
