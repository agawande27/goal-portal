import express from 'express';
import { AdminController } from '../controllers/AdminController.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication and admin role
router.use(authenticate);
router.use(authorize('ADMIN'));

// Cycle management
router.post('/cycles', AdminController.createCycle);
router.get('/cycles', AdminController.getCycles);
router.post('/cycles/:cycleId/activate', AdminController.activateCycle);

// Goal sheet management
router.post('/goal-sheets/:goalSheetId/unlock', AdminController.unlockGoalSheet);

// User management
router.post('/users', AdminController.createUser);
router.get('/users', AdminController.getAllUsers);

// Reporting and analysis
router.get('/reports/completion', AdminController.getCompletionReport);
router.get('/reports/export-csv', AdminController.exportCycleDataCSV);

// Audit logs
router.get('/audit-logs', AdminController.getAuditLogs);

// Dashboard and statistics
router.get('/dashboard/overview', AdminController.getDashboardOverview);
router.get('/statistics/users', AdminController.getUserStats);

export default router;
