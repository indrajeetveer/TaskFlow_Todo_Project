import { Router } from 'express'
import { getDatabaseStatus } from '../config/db.js'

const router = Router()

/**
 * GET /api/health
 * Confirms that the API is running and reports the database connection state.
 */
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
    database: getDatabaseStatus(),
  })
})

export default router
