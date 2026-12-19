import 'dotenv/config'

import app from './app.js'
import { connectDatabase, disconnectDatabase } from './config/db.js'

const PORT = process.env.PORT || 5000

let server

/**
 * Connect to the database first, then begin listening.
 * This guarantees the API never serves traffic before MongoDB is ready.
 */
async function startServer() {
  try {
    await connectDatabase()

    server = app.listen(PORT, () => {
      console.log(`[server] Listening on http://localhost:${PORT}`)
    })
  } catch (error) {
    console.error(`[server] Failed to start: ${error.message}`)
    process.exit(1)
  }
}

/**
 * Close the HTTP server and database connection before exiting.
 */
async function shutdown(signal) {
  console.log(`[server] ${signal} received, shutting down gracefully...`)

  try {
    if (server) {
      await new Promise((resolve, reject) => {
        server.close((error) => (error ? reject(error) : resolve()))
      })
    }

    await disconnectDatabase()

    console.log('[server] Shutdown complete')
    process.exit(0)
  } catch (error) {
    console.error(`[server] Error during shutdown: ${error.message}`)
    process.exit(1)
  }
}

process.on('SIGINT', () => shutdown('SIGINT'))
process.on('SIGTERM', () => shutdown('SIGTERM'))

startServer()
