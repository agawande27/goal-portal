import express from 'express';
import { ApprovalController } from '../controllers/ApprovalController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and manager/admin role
router.use(authenticate);
router.use(authorize('MANAGER', 'ADMIN'));

// Approval routes
router.post('/:goalId/approve', ApprovalController.approveGoal);
router.post('/:goalId/reject', ApprovalController.rejectGoal);
router.post('/sheets/:goalSheetId/rework', ApprovalController.requestRework);
router.post('/sheets/:goalSheetId/bulk-approve', ApprovalController.bulkApproveGoals);

// Read routes
router.get('/:goalId', ApprovalController.getApproval);
router.get('/pending', ApprovalController.getPendingApprovals);
router.get('/history/:goalSheetId', ApprovalController.getApprovalHistory);

export default router;
