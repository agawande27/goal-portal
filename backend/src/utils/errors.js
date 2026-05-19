// Custom error class
export class AppError extends Error {
  constructor(message, statusCode) {
    super(message);
    this.statusCode = statusCode;
    Error.captureStackTrace(this, this.constructor);
  }
}

// Error types
export const ErrorTypes = {
  VALIDATION: { message: 'Validation Error', code: 400 },
  UNAUTHORIZED: { message: 'Unauthorized', code: 401 },
  FORBIDDEN: { message: 'Forbidden', code: 403 },
  NOT_FOUND: { message: 'Not Found', code: 404 },
  CONFLICT: { message: 'Conflict', code: 409 },
  INTERNAL_SERVER: { message: 'Internal Server Error', code: 500 },
};

// Throw specific errors
export const throwError = (type, message = null) => {
  const error = ErrorTypes[type] || ErrorTypes.INTERNAL_SERVER;
  throw new AppError(message || error.message, error.code);
};
