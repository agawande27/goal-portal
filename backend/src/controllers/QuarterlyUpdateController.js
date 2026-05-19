import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';
import { validateQuarterlyUpdate } from '../validators/schemas.js';
import { QuarterlyUpdateService } from '../services/QuarterlyUpdateService.js';
import { AdminService } from '../services/AdminService.js';

export class QuarterlyUpdateController {
  static async recordAchievement(req, res, next) {
    try {
      const { goalId } = req.params;
      const { cycleId, achievement, status, comments } = req.body;

      if (!cycleId) {
        return sendError(res, 'Cycle ID is required', 400);
      }

      const { error, value } = validateQuarterlyUpdate({
        achievement,
        status,
        comments,
      });

      if (error) {
        return sendError(res, error.details[0].message, 400);
      }

      const quarterlyUpdate = await QuarterlyUpdateService.recordAchievement(
        goalId,
        cycleId,
        {
          achievement: value.achievement,
          status: value.status,
          comments: value.comments,
        }
      );

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'CHECKIN_UPDATE',
        'QuarterlyUpdate',
        goalId,
        null,
        {
          achievement: value.achievement,
          status: value.status,
          progressScore: quarterlyUpdate.progressScore,
        }
      );

      sendSuccess(res, quarterlyUpdate, 'Achievement recorded successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async addComment(req, res, next) {
    try {
      const { quarterlyUpdateId } = req.params;
      const { comment } = req.body;

      if (!comment) {
        return sendError(res, 'Comment is required', 400);
      }

      const newComment = await QuarterlyUpdateService.addComment(
        quarterlyUpdateId,
        req.user.userId,
        comment
      );

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'CREATE',
        'CheckinComment',
        quarterlyUpdateId,
        null,
        { comment }
      );

      sendSuccess(res, newComment, 'Comment added successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  static async getQuarterlyUpdate(req, res, next) {
    try {
      const { goalId, cycleId } = req.params;

      const quarterlyUpdate = await QuarterlyUpdateService.getQuarterlyUpdate(goalId, cycleId);

      if (!quarterlyUpdate) {
        return sendError(res, 'Quarterly update not found', 404);
      }

      sendSuccess(res, quarterlyUpdate, 'Quarterly update retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getEmployeeQuarterlyUpdates(req, res, next) {
    try {
      const { userId } = req.params;
      const { cycleId } = req.query;

      if (!cycleId) {
        return sendError(res, 'Cycle ID is required', 400);
      }

      const updates = await QuarterlyUpdateService.getEmployeeQuarterlyUpdates(userId, cycleId);

      sendSuccess(res, updates, 'Employee quarterly updates retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getTeamQuarterlyUpdates(req, res, next) {
    try {
      const { cycleId } = req.query;
      const { skip = 0, take = 10 } = req.query;

      if (!cycleId) {
        return sendError(res, 'Cycle ID is required', 400);
      }

      const result = await QuarterlyUpdateService.getTeamQuarterlyUpdates(
        req.user.userId,
        cycleId,
        parseInt(skip),
        parseInt(take)
      );

      sendPaginated(
        res,
        result.updates,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Team quarterly updates retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  static async getEmployeeDashboard(req, res, next) {
    try {
      const { userId } = req.params;

      const dashboard = await QuarterlyUpdateService.getEmployeeDashboard(userId);

      sendSuccess(res, dashboard, 'Employee dashboard retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getManagerDashboard(req, res, next) {
    try {
      const dashboard = await QuarterlyUpdateService.getManagerDashboard(req.user.userId);

      sendSuccess(res, dashboard, 'Manager dashboard retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getQuarterlyReport(req, res, next) {
    try {
      const { cycleId } = req.query;
      const { skip = 0, take = 50 } = req.query;

      if (!cycleId) {
        return sendError(res, 'Cycle ID is required', 400);
      }

      const result = await QuarterlyUpdateService.getQuarterlyReport(
        cycleId,
        parseInt(skip),
        parseInt(take)
      );

      sendPaginated(
        res,
        result.updates,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Quarterly report retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }
}
