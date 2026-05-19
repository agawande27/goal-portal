import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';
import { validateCycle } from '../validators/schemas.js';
import { AdminService } from '../services/AdminService.js';
import { AuthService } from '../services/AuthService.js';

export class AdminController {
  static async createCycle(req, res, next) {
    try {
      const { error, value } = validateCycle(req.body);

      if (error) {
        return sendError(res, error.details[0].message, 400);
      }

      const cycle = await AdminService.createCycle(value);

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'CREATE',
        'Cycle',
        cycle.id,
        null,
        cycle
      );

      sendSuccess(res, cycle, 'Cycle created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getCycles(req, res, next) {
    try {
      const { skip = 0, take = 10 } = req.query;

      const result = await AdminService.getCycles(parseInt(skip), parseInt(take));

      sendPaginated(
        res,
        result.cycles,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Cycles retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  static async activateCycle(req, res, next) {
    try {
      const { cycleId } = req.params;

      const cycle = await AdminService.activateCycle(cycleId);

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'UPDATE',
        'Cycle',
        cycleId,
        { isActive: false },
        { isActive: true }
      );

      sendSuccess(res, cycle, 'Cycle activated successfully');
    } catch (error) {
      next(error);
    }
  }

  static async unlockGoalSheet(req, res, next) {
    try {
      const { goalSheetId } = req.params;

      const goalSheet = await AdminService.unlockGoalSheet(goalSheetId);

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'UNLOCK',
        'GoalSheet',
        goalSheetId,
        { status: 'APPROVED' },
        { status: 'DRAFT' }
      );

      sendSuccess(res, goalSheet, 'Goal sheet unlocked successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getAuditLogs(req, res, next) {
    try {
      const { userId, actionType, entityType, startDate, endDate, skip = 0, take = 50 } = req.query;

      const result = await AdminService.getAuditLogs(
        {
          userId,
          actionType,
          entityType,
          startDate,
          endDate,
        },
        parseInt(skip),
        parseInt(take)
      );

      sendPaginated(
        res,
        result.logs,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Audit logs retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  static async getCompletionReport(req, res, next) {
    try {
      const { cycleId } = req.query;

      if (!cycleId) {
        return sendError(res, 'Cycle ID is required', 400);
      }

      const report = await AdminService.getCompletionReport(cycleId);

      sendSuccess(res, report, 'Completion report retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async exportCycleDataCSV(req, res, next) {
    try {
      const { cycleId } = req.query;

      if (!cycleId) {
        return sendError(res, 'Cycle ID is required', 400);
      }

      const csv = await AdminService.exportCycleDataCSV(cycleId);

      res.header('Content-Type', 'text/csv');
      res.header('Content-Disposition', 'attachment; filename=cycle-data.csv');
      res.send(csv);
    } catch (error) {
      next(error);
    }
  }

  static async getUserStats(req, res, next) {
    try {
      const stats = await AdminService.getUserStats();

      sendSuccess(res, stats, 'User statistics retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getDashboardOverview(req, res, next) {
    try {
      const overview = await AdminService.getDashboardOverview();

      sendSuccess(res, overview, 'Dashboard overview retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async createUser(req, res, next) {
    try {
      const { email, password, firstName, lastName, role, department, managerId } = req.body;

      const user = await AuthService.register({
        email,
        password,
        firstName,
        lastName,
        role,
        department,
        managerId,
      });

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'CREATE',
        'User',
        user.user.id,
        null,
        user.user
      );

      sendSuccess(res, user, 'User created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getAllUsers(req, res, next) {
    try {
      const { skip = 0, take = 10, role } = req.query;

      const result = await AuthService.getAllUsers(
        parseInt(skip),
        parseInt(take),
        role
      );

      sendPaginated(
        res,
        result.users,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Users retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }
}
