/**
 * Catch-all middleware for unknown routes.
 * Forwards a 404 error to the centralized error handler so that every
 * unmatched request receives a consistent JSON response.
 */
export function notFound(req, res, next) {
  const error = new Error(`Route not found: ${req.method} ${req.originalUrl}`)
  error.statusCode = 404
  next(error)
}
