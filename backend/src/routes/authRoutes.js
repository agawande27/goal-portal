import express from 'express';
import { AuthController } from '../controllers/AuthController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.post('/register', AuthController.register);
router.post('/login', AuthController.login);

// Protected routes
router.get('/profile', authenticate, AuthController.getProfile);
router.put('/profile', authenticate, AuthController.updateProfile);
router.get('/team', authenticate, authorize('MANAGER', 'ADMIN'), AuthController.getManagerTeam);

// Admin routes
router.get('/users', authenticate, authorize('ADMIN'), AuthController.getAllUsers);

export default router;
