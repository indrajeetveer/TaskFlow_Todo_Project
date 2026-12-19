import express from 'express'
import cors from 'cors'

import healthRoutes from './routes/health.routes.js'
import authRoutes from './routes/auth.routes.js'
import taskRoutes from './routes/task.routes.js'
import userRoutes from './routes/user.routes.js'
import { notFound } from './middleware/notFound.middleware.js'
import { errorHandler } from './middleware/error.middleware.js'

const app = express()

// Do not advertise the framework in responses.
app.disable('x-powered-by')

// Allow requests only from the configured frontend origin.
app.use(
  cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  }),
)

// Body parsers (built into Express 5).
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// API routes.
app.use('/api/health', healthRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/tasks', taskRoutes)
app.use('/api/users', userRoutes)

// Unknown routes -> centralized 404, then centralized error handling.
app.use(notFound)
app.use(errorHandler)

export default app
