import api from './api.js'

/**
 * Thin wrapper around the authenticated task endpoints.
 *
 * Every call reuses the shared Axios instance, so the JWT interceptor applies
 * automatically. Ownership is enforced by the backend - the client never sends
 * a userId. Each function unwraps the backend's { success, message, data }
 * envelope and returns just the useful payload.
 */

/**
 * List the authenticated user's tasks.
 * @param {object} params - search, priority, status, due, sort
 * @returns {Promise<Array>} the matching tasks
 */
export async function listTasks(params = {}) {
  const { data } = await api.get('/tasks', { params })
  return data?.data?.tasks ?? []
}

/**
 * Create a task. Payload: { title, description, priority, dueDate }.
 */
export async function createTask(payload) {
  const { data } = await api.post('/tasks', payload)
  return data?.data?.task
}

/**
 * Update a task. Payload: { title, description, priority, dueDate }.
 * Completion is intentionally NOT settable here (separate endpoints).
 */
export async function updateTask(id, payload) {
  const { data } = await api.put(`/tasks/${id}`, payload)
  return data?.data?.task
}

/**
 * Delete a task.
 */
export async function deleteTask(id) {
  const { data } = await api.delete(`/tasks/${id}`)
  return data?.data?.task
}

/**
 * Mark a task as completed.
 */
export async function completeTask(id) {
  const { data } = await api.patch(`/tasks/${id}/complete`)
  return data?.data?.task
}

/**
 * Reopen a completed task.
 */
export async function reopenTask(id) {
  const { data } = await api.patch(`/tasks/${id}/reopen`)
  return data?.data?.task
}
