/**
 * Error with an HTTP status code attached, so the centralized error
 * middleware can build a consistent JSON response.
 */
export class ApiError extends Error {
  constructor(statusCode, message) {
    super(message)
    this.name = 'ApiError'
    this.statusCode = statusCode
  }

  static badRequest(message = 'Bad request') {
    return new ApiError(400, message)
  }

  static unauthorized(message = 'Unauthorized') {
    return new ApiError(401, message)
  }

  static notFound(message = 'Not found') {
    return new ApiError(404, message)
  }

  static conflict(message = 'Conflict') {
    return new ApiError(409, message)
  }
}
