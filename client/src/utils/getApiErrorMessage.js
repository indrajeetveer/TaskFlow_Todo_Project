import axios from 'axios'

/**
 * Turn any thrown value (usually an Axios error) into a message that is safe
 * and useful to show the user.
 *
 * The backend always replies with { success: false, message }, so we prefer
 * that message when it exists. Network/timeout failures have no response and
 * are translated into a clear, connection-focused message instead.
 */
export function getApiErrorMessage(
  error,
  fallback = 'Something went wrong. Please try again.',
) {
  if (axios.isAxiosError(error)) {
    if (error.response) {
      return error.response.data?.message || fallback
    }

    if (error.code === 'ECONNABORTED') {
      return 'The request timed out. Please try again.'
    }

    return 'Unable to reach the server. Please check your connection and try again.'
  }

  return fallback
}
