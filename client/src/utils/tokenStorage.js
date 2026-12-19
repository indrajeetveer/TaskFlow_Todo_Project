/**
 * Single place for reading/writing the auth token.
 *
 * Security note: the JWT is kept in localStorage for this assignment. This is
 * simple and survives reloads, but it is readable by any script running on the
 * page, so it is exposed to XSS. Centralising access here keeps the trade-off
 * in one spot and makes swapping to an httpOnly cookie straightforward later.
 * The user's password is never stored anywhere on the client.
 */
const TOKEN_KEY = 'todo_app_token'

export function getToken() {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    // Access can throw when storage is disabled or unavailable.
    return null
  }
}

export function setToken(token) {
  try {
    localStorage.setItem(TOKEN_KEY, token)
  } catch {
    // Ignore write failures (e.g. private mode); the app still works in-memory.
  }
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // Ignore removal failures.
  }
}
