import express from 'express';
import { QuarterlyUpdateController } from '../controllers/QuarterlyUpdateController.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Record achievement
router.post('/:goalId/record', QuarterlyUpdateController.recordAchievement);
router.get('/:goalId/:cycleId', QuarterlyUpdateController.getQuarterlyUpdate);

// Comments
router.post('/:quarterlyUpdateId/comments', QuarterlyUpdateController.addComment);

// Employee quarterly updates
router.get('/employee/:userId', QuarterlyUpdateController.getEmployeeQuarterlyUpdates);

// Team quarterly updates (for managers)
router.get('/team/updates', QuarterlyUpdateController.getTeamQuarterlyUpdates);

// Reports
router.get('/report/quarterly', QuarterlyUpdateController.getQuarterlyReport);

// Dashboards
router.get('/dashboard/employee/:userId', QuarterlyUpdateController.getEmployeeDashboard);
router.get('/dashboard/manager', QuarterlyUpdateController.getManagerDashboard);

export default router;
