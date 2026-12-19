/**
 * Centralized error handler.
 *
 * Express 5 recognises this as an error handler because it declares four
 * arguments, so it always receives errors forwarded via next(error).
 * It returns a consistent JSON shape and hides internal details
 * (stack traces, raw messages) when running in production.
 */
export function errorHandler(err, req, res, next) {
  // If the response has already started streaming, defer to Express's default handler.
  if (res.headersSent) {
    return next(err)
  }

  let statusCode = err.statusCode || err.status || 500
  let message = err.message || 'Something went wrong'

  // Translate Mongo's duplicate-key error (e.g. a unique email) into a 409.
  if (err.code === 11000) {
    statusCode = 409
    message = 'A record with these details already exists'
  }

  const isProduction = process.env.NODE_ENV === 'production'
  const isServerError = statusCode >= 500

  // Never leak internal error details for unexpected (5xx) failures in production.
  if (isServerError && isProduction) {
    message = 'Internal server error'
  }

  // Log the full error server-side (only unexpected errors need the noise).
  if (isServerError) {
    console.error('[error]', err)
  }

  const body = {
    success: false,
    message,
  }

  // Include the stack trace only outside production to aid local debugging.
  if (!isProduction && isServerError) {
    body.stack = err.stack
  }

  res.status(statusCode).json(body)
}
