import { Router } from 'express'
import {
  createTask,
  getTasks,
  getTaskById,
  updateTask,
  deleteTask,
  completeTask,
  reopenTask,
} from '../controllers/task.controller.js'
import { authenticate } from '../middleware/auth.middleware.js'

const router = Router()

// Every task route requires a valid Bearer token.
router.use(authenticate)

router.route('/').post(createTask).get(getTasks)

router.patch('/:id/complete', completeTask)
router.patch('/:id/reopen', reopenTask)

router.route('/:id').get(getTaskById).put(updateTask).delete(deleteTask)

export default router
