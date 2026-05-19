import { sendError } from '../utils/response.js';
import { AppError } from '../utils/errors.js';

// Global error handler middleware
export const errorHandler = (err, req, res, next) => {
  console.error('Error:', err);

  // Handle Joi validation errors
  if (err.details) {
    const message = err.details.map(d => d.message).join(', ');
    return sendError(res, message, 400);
  }

  // Handle custom app errors
  if (err instanceof AppError) {
    return sendError(res, err.message, err.statusCode);
  }

  // Handle Prisma errors
  if (err.code === 'P2002') {
    return sendError(res, 'This record already exists', 409);
  }

  if (err.code === 'P2025') {
    return sendError(res, 'Record not found', 404);
  }

  // Default server error
  return sendError(res, err.message || 'Internal Server Error', 500);
};

// 404 handler
export const notFoundHandler = (req, res) => {
  sendError(res, 'Route not found', 404);
};
