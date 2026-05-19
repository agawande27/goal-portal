import express from 'express';
import { GoalController } from '../controllers/GoalController.js';
import { authenticate, authorize, ownerOrManager } from '../middleware/auth.js';

const router = express.Router();

// All routes require authentication
router.use(authenticate);

// Goal sheet routes
router.post('/sheets', GoalController.createGoalSheet);
router.get('/sheets/:goalSheetId', GoalController.getGoalSheet);
router.get('/user/:userId', ownerOrManager, GoalController.getUserGoalSheets);
router.post('/sheets/:goalSheetId/submit', GoalController.submitGoalSheet);

// Team goal sheets (for managers)
router.get('/team/sheets', authorize('MANAGER', 'ADMIN'), GoalController.getTeamGoalSheets);

// Goal routes
router.post('/sheets/:goalSheetId/goals', GoalController.addGoal);
router.get('/:goalId', GoalController.getGoal);
router.put('/:goalId', GoalController.updateGoal);
router.delete('/:goalId', GoalController.deleteGoal);

// Cycle route
router.get('/cycles/active', GoalController.getCurrentCycleForUser);

export default router;
