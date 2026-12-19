import User from '../models/user.model.js'
import { ApiError } from '../utils/ApiError.js'

const MIN_PASSWORD_LENGTH = 8
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/**
 * Build the safe, public representation of a user.
 * Includes timestamps for the profile view and never exposes the password hash.
 */
function toProfileUser(user) {
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  }
}

/**
 * GET /api/users/profile
 * Return the authenticated user's own profile.
 */
export async function getProfile(req, res) {
  // Identity comes from the verified token, never from the request.
  const user = await User.findById(req.user.id)

  if (!user) {
    throw ApiError.notFound('User not found')
  }

  res.status(200).json({
    success: true,
    message: 'Profile retrieved successfully',
    data: { user: toProfileUser(user) },
  })
}

/**
 * PUT /api/users/profile
 * Update the authenticated user's name and/or email.
 * Only these two fields are ever accepted, so _id, password and other
 * internal fields cannot be mass-assigned.
 */
export async function updateProfile(req, res) {
  const { name, email } = req.body ?? {}
  const updates = {}

  if (name !== undefined) {
    if (typeof name !== 'string' || name.trim().length === 0) {
      throw ApiError.badRequest('Name is required')
    }

    updates.name = name.trim()
  }

  if (email !== undefined) {
    if (typeof email !== 'string') {
      throw ApiError.badRequest('Email must be a string')
    }

    const normalizedEmail = email.trim().toLowerCase()

    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      throw ApiError.badRequest('Please provide a valid email address')
    }

    updates.email = normalizedEmail
  }

  if (Object.keys(updates).length === 0) {
    throw ApiError.badRequest('Provide a name and/or email to update')
  }

  // Reject an email that already belongs to a different account.
  if (updates.email) {
    const existing = await User.findOne({ email: updates.email })

    if (existing && existing._id.toString() !== req.user.id) {
      throw ApiError.conflict('An account with this email already exists')
    }
  }

  const user = await User.findByIdAndUpdate(
    req.user.id,
    { $set: updates },
    { new: true, runValidators: true },
  )

  if (!user) {
    throw ApiError.notFound('User not found')
  }

  res.status(200).json({
    success: true,
    message: 'Profile updated successfully',
    data: { user: toProfileUser(user) },
  })
}

/**
 * PATCH /api/users/change-password
 * Verify the current password, then replace it. The User model's pre-save
 * hook hashes the new value exactly once.
 */
export async function changePassword(req, res) {
  const { currentPassword, newPassword } = req.body ?? {}

  if (!currentPassword || !newPassword) {
    throw ApiError.badRequest('Current password and new password are required')
  }

  if (typeof currentPassword !== 'string' || typeof newPassword !== 'string') {
    throw ApiError.badRequest('Passwords must be strings')
  }

  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    throw ApiError.badRequest(
      `New password must be at least ${MIN_PASSWORD_LENGTH} characters long`,
    )
  }

  // password is select:false, so opt in explicitly to compare it.
  const user = await User.findById(req.user.id).select('+password')

  if (!user) {
    throw ApiError.notFound('User not found')
  }

  const isCurrentPasswordValid = await user.comparePassword(currentPassword)

  if (!isCurrentPasswordValid) {
    // Consistent with the login convention for bad credentials.
    throw ApiError.unauthorized('Current password is incorrect')
  }

  // Assign the plain value; the pre-save hook hashes it because the field
  // is now modified. Never log or return this value.
  user.password = newPassword
  await user.save()

  res.status(200).json({
    success: true,
    message: 'Password changed successfully',
    data: { user: toProfileUser(user) },
  })
}
