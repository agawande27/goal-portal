import { verifyToken } from '../utils/jwt.js';
import { sendError } from '../utils/response.js';

// Authentication middleware
export const authenticate = (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendError(res, 'No token provided', 401);
    }

    const token = authHeader.slice(7); // Remove "Bearer " prefix
    const decoded = verifyToken(token);

    if (!decoded) {
      return sendError(res, 'Invalid or expired token', 401);
    }

    req.user = decoded;
    next();
  } catch (error) {
    return sendError(res, 'Authentication failed', 401);
  }
};

// Authorization middleware - Check user role
export const authorize = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return sendError(res, 'User not authenticated', 401);
    }

    if (!allowedRoles.includes(req.user.role)) {
      return sendError(res, 'You do not have permission to access this resource', 403);
    }

    next();
  };
};

// Check if user is their own resource or is manager/admin
export const ownerOrManager = (req, res, next) => {
  if (!req.user) {
    return sendError(res, 'User not authenticated', 401);
  }

  const userId = req.params.userId || req.body.userId;
  
  if (req.user.userId !== userId && !['MANAGER', 'ADMIN'].includes(req.user.role)) {
    return sendError(res, 'You do not have permission to access this resource', 403);
  }

  next();
};
