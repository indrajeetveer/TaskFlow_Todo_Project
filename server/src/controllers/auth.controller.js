import User from '../models/user.model.js'
import { ApiError } from '../utils/ApiError.js'
import { generateToken } from '../utils/token.js'

const MIN_PASSWORD_LENGTH = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Build the safe, public representation of a user.
 * Never exposes the password hash.
 */
function toPublicUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
  }
}

/**
 * POST /api/auth/register
 * Create a new account with a hashed password and return a JWT.
 */
export async function register(req, res) {
  const { name, email, password } = req.body ?? {}

  if (!name || !email || !password) {
    throw ApiError.badRequest('Name, email and password are required')
  }

  const normalizedName = String(name).trim()
  const normalizedEmail = String(email).trim().toLowerCase()

  if (!normalizedName) {
    throw ApiError.badRequest('Name is required')
  }

  if (!EMAIL_PATTERN.test(normalizedEmail)) {
    throw ApiError.badRequest('Please provide a valid email address')
  }

  if (String(password).length < MIN_PASSWORD_LENGTH) {
    throw ApiError.badRequest(
      `Password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
    )
  }

  const existingUser = await User.findOne({ email: normalizedEmail })

  if (existingUser) {
    throw ApiError.conflict('An account with this email already exists')
  }

  const user = await User.create({
    name: normalizedName,
    email: normalizedEmail,
    password,
  })

  const token = generateToken(user._id)

  res.status(201).json({
    success: true,
    message: 'Registration successful',
    data: {
      user: toPublicUser(user),
      token,
    },
  })
}

/**
 * POST /api/auth/login
 * Verify credentials and return a JWT. Errors are intentionally generic
 * so they do not reveal whether an email is registered.
 */
export async function login(req, res) {
  const { email, password } = req.body ?? {}

  if (!email || !password) {
    throw ApiError.badRequest('Email and password are required')
  }

  const normalizedEmail = String(email).trim().toLowerCase()

  // password is select:false by default, so opt in explicitly.
  const user = await User.findOne({ email: normalizedEmail }).select('+password')

  if (!user) {
    throw ApiError.unauthorized('Invalid email or password')
  }

  const isPasswordValid = await user.comparePassword(String(password))

  if (!isPasswordValid) {
    throw ApiError.unauthorized('Invalid email or password')
  }

  const token = generateToken(user._id)

  res.status(200).json({
    success: true,
    message: 'Login successful',
    data: {
      user: toPublicUser(user),
      token,
    },
  })
}

/**
 * GET /api/auth/me
 * Return the currently authenticated user. `req.user` is populated by the
 * authenticate middleware and already contains only safe fields.
 */
export function getMe(req, res) {
  res.status(200).json({
    success: true,
    message: 'Authenticated user retrieved',
    data: {
      user: req.user,
    },
  })
}
