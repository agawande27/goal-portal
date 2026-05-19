import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';
import { validateGoal, validateGoalSheet } from '../validators/schemas.js';
import { GoalService } from '../services/GoalService.js';
import { AdminService } from '../services/AdminService.js';

export class GoalController {
  static async createGoalSheet(req, res, next) {
    try {
      const { cycleId } = req.body;

      if (!cycleId) {
        return sendError(res, 'Cycle ID is required', 400);
      }

      const goalSheet = await GoalService.createGoalSheet(req.user.userId, cycleId);

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'CREATE',
        'GoalSheet',
        goalSheet.id,
        null,
        goalSheet
      );

      sendSuccess(res, goalSheet, 'Goal sheet created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async addGoal(req, res, next) {
    try {
      const { goalSheetId } = req.params;
      const { error, value } = validateGoal(req.body);

      if (error) {
        return sendError(res, error.details[0].message, 400);
      }

      const goal = await GoalService.addGoal(goalSheetId, value);

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'CREATE',
        'Goal',
        goal.id,
        null,
        goal
      );

      sendSuccess(res, goal, 'Goal added successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async updateGoal(req, res, next) {
    try {
      const { goalId } = req.params;

      // Validate weightage and other fields
      const { thrustArea, title, description, target, weightage } = req.body;

      const updateData = {};
      if (thrustArea) updateData.thrustArea = thrustArea;
      if (title) updateData.title = title;
      if (description) updateData.description = description;
      if (target !== undefined) updateData.target = target;
      if (weightage !== undefined) updateData.weightage = weightage;

      const oldGoal = await GoalService.getGoal(goalId);
      const updatedGoal = await GoalService.updateGoal(goalId, updateData);

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'UPDATE',
        'Goal',
        goalId,
        oldGoal,
        updatedGoal
      );

      sendSuccess(res, updatedGoal, 'Goal updated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async deleteGoal(req, res, next) {
    try {
      const { goalId } = req.params;

      const goal = await GoalService.getGoal(goalId);
      await GoalService.deleteGoal(goalId);

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'DELETE',
        'Goal',
        goalId,
        goal,
        null
      );

      sendSuccess(res, null, 'Goal deleted successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getGoalSheet(req, res, next) {
    try {
      const { goalSheetId } = req.params;

      const goalSheet = await GoalService.getGoalSheet(goalSheetId);

      sendSuccess(res, goalSheet, 'Goal sheet retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getUserGoalSheets(req, res, next) {
    try {
      const { userId } = req.params;
      const { skip = 0, take = 10 } = req.query;

      const result = await GoalService.getUserGoalSheets(
        userId,
        parseInt(skip),
        parseInt(take)
      );

      sendPaginated(
        res,
        result.goalSheets,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Goal sheets retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  static async getTeamGoalSheets(req, res, next) {
    try {
      const { cycleId } = req.query;
      const { skip = 0, take = 10 } = req.query;

      const result = await GoalService.getTeamGoalSheets(
        req.user.userId,
        cycleId || null,
        parseInt(skip),
        parseInt(take)
      );

      sendPaginated(
        res,
        result.goalSheets,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Team goal sheets retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  static async submitGoalSheet(req, res, next) {
    try {
      const { goalSheetId } = req.params;

      const oldSheet = await GoalService.getGoalSheet(goalSheetId);
      const updatedSheet = await GoalService.submitGoalSheet(goalSheetId, req.user.userId);

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'UPDATE',
        'GoalSheet',
        goalSheetId,
        { status: oldSheet.status },
        { status: updatedSheet.status }
      );

      sendSuccess(res, updatedSheet, 'Goal sheet submitted successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getGoal(req, res, next) {
    try {
      const { goalId } = req.params;

      const goal = await GoalService.getGoal(goalId);

      sendSuccess(res, goal, 'Goal retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getCurrentCycleForUser(req, res, next) {
    try {
      const prisma = (await import('../config/database.js')).default;

      // Get active cycle
      const activeCycle = await prisma.cycle.findFirst({
        where: { isActive: true },
        orderBy: { startDate: 'desc' },
      });

      sendSuccess(res, activeCycle, 'Active cycle retrieved successfully');
    } catch (error) {
      next(error);
    }
  }
}
