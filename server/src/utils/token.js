import jwt from 'jsonwebtoken'

/**
 * Sign a JWT that identifies the given user.
 * Only the user id is placed in the payload - never credentials.
 */
export function generateToken(userId) {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error('JWT_SECRET is not defined. Add it to server/.env')
  }

  return jwt.sign({ id: userId.toString() }, secret, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })
}

/**
 * Verify a JWT using the server-side secret and return its decoded payload.
 * Throws (JsonWebTokenError / TokenExpiredError / missing-secret Error) on
 * any failure, so callers can translate the outcome into a 401 response.
 */
export function verifyToken(token) {
  const secret = process.env.JWT_SECRET

  if (!secret) {
    throw new Error('JWT_SECRET is not defined. Add it to server/.env')
  }

  return jwt.verify(token, secret)
}
