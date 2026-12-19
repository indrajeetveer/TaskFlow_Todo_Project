import User from '../models/user.model.js'
import { ApiError } from '../utils/ApiError.js'
import { verifyToken } from '../utils/token.js'

/**
 * Pull the raw token out of a `Authorization: Bearer <token>` header.
 * Returns null when the header is missing or not in the expected format.
 */
function extractBearerToken(header) {
  if (!header || typeof header !== 'string') {
    return null
  }

  const parts = header.split(' ')

  // Must be exactly two parts: the "Bearer" scheme and the token.
  if (parts.length !== 2) {
    return null
  }

  const [scheme, token] = parts

  if (scheme !== 'Bearer' || !token) {
    return null
  }

  return token
}

/**
 * Authentication middleware.
 *
 * Verifies the Bearer JWT, loads the matching user from MongoDB and exposes a
 * safe user object on `req.user`. The authenticated identity ALWAYS comes from
 * the signed token - never from anything the client sends in the body/query.
 *
 * Any failure results in a 401 so protected routes are never reached.
 * Unexpected database errors are forwarded to the centralized error handler.
 */
export async function authenticate(req, res, next) {
  try {
    const token = extractBearerToken(req.headers.authorization)

    if (!token) {
      // Cover both a completely missing header and a malformed one.
      throw ApiError.unauthorized(
        'Authentication required. Provide a valid Bearer token.',
      )
    }

    let payload

    try {
      payload = verifyToken(token)
    } catch (error) {
      if (error.name === 'TokenExpiredError') {
        throw ApiError.unauthorized('Authentication token has expired')
      }

      throw ApiError.unauthorized('Invalid authentication token')
    }

    const userId = payload?.id

    if (!userId) {
      throw ApiError.unauthorized('Invalid authentication token')
    }

    let user

    try {
      user = await User.findById(userId)
    } catch (error) {
      // A malformed id inside a token cannot happen with tokens we signed, but
      // treat it as an invalid token rather than a server error.
      if (error.name === 'CastError') {
        throw ApiError.unauthorized('Invalid authentication token')
      }

      throw error
    }

    if (!user) {
      throw ApiError.unauthorized('The user for this token no longer exists')
    }

    // Attach only safe, non-sensitive fields. The password hash is never loaded
    // here (the schema marks it select:false) and is never exposed.
    req.user = {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    }

    // Do not log the token itself - only that authentication succeeded.
    console.log(`[auth] Authenticated user ${req.user.id}`)

    next()
  } catch (error) {
    next(error)
  }
}
