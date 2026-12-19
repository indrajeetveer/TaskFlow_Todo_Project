import api from './api.js'

/*
 * Thin wrapper around the user endpoints in
 * server/src/routes/user.routes.js. It reuses the shared, authenticated
 * Axios instance so the Bearer token is attached automatically and unwraps
 * the standard { success, message, data } envelope.
 */

/**
 * GET /api/users/profile
 * Returns the authenticated user's profile ({ id, name, email, ... }).
 */
export async function getProfile() {
  const { data } = await api.get('/users/profile')
  return data?.data?.user ?? null
}

/**
 * PUT /api/users/profile
 * Updates the authenticated user's name and/or email.
 */
export async function updateProfile(payload) {
  const { data } = await api.put('/users/profile', payload)
  return data?.data?.user ?? null
}

/**
 * PATCH /api/users/change-password
 * Verifies the current password, then sets the new one.
 */
export async function changePassword(payload) {
  const { data } = await api.patch('/users/change-password', payload)
  return data?.data?.user ?? null
}
