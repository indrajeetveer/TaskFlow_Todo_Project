import mongoose from 'mongoose'

/**
 * Human-readable labels for mongoose.connection.readyState.
 * 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
 */
const CONNECTION_STATES = {
  0: 'disconnected',
  1: 'connected',
  2: 'connecting',
  3: 'disconnecting',
}

/**
 * Connect to MongoDB Atlas using the MONGO_URI environment variable.
 * Resolves once the connection is established and rejects on failure,
 * so callers can avoid starting the HTTP server before the database is ready.
 */
export async function connectDatabase() {
  const uri = process.env.MONGO_URI

  if (!uri) {
    throw new Error(
      'MONGO_URI is not defined. Add a valid MongoDB Atlas connection string to server/.env',
    )
  }

  mongoose.connection.on('connected', () => {
    console.log('[db] MongoDB connected')
  })

  mongoose.connection.on('error', (error) => {
    console.error(`[db] MongoDB connection error: ${error.message}`)
  })

  mongoose.connection.on('disconnected', () => {
    console.warn('[db] MongoDB disconnected')
  })

  await mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  })
}

/**
 * Close the current database connection. Used during graceful shutdown.
 */
export async function disconnectDatabase() {
  await mongoose.connection.close()
}

/**
 * Return the current database connection state as a readable string.
 */
export function getDatabaseStatus() {
  return CONNECTION_STATES[mongoose.connection.readyState] ?? 'unknown'
}
