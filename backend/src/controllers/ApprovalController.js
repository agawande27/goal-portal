import { sendSuccess, sendError, sendPaginated } from '../utils/response.js';
import { ApprovalService } from '../services/ApprovalService.js';
import { AdminService } from '../services/AdminService.js';

export class ApprovalController {
  static async approveGoal(req, res, next) {
    try {
      const { goalId } = req.params;
      const { target, weightage, comments } = req.body;

      const approval = await ApprovalService.approveGoal(req.user.userId, goalId, {
        target,
        weightage,
        comments,
      });

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'APPROVE',
        'Goal',
        goalId,
        null,
        { status: 'APPROVED', target, weightage }
      );

      sendSuccess(res, approval, 'Goal approved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async rejectGoal(req, res, next) {
    try {
      const { goalId } = req.params;
      const { comments } = req.body;

      const approval = await ApprovalService.rejectGoal(req.user.userId, goalId, {
        comments,
      });

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'REJECT',
        'Goal',
        goalId,
        null,
        { status: 'REJECTED', comments }
      );

      sendSuccess(res, approval, 'Goal rejected successfully');
    } catch (error) {
      next(error);
    }
  }

  static async requestRework(req, res, next) {
    try {
      const { goalSheetId } = req.params;
      const { comments } = req.body;

      const goalSheet = await ApprovalService.requestRework(
        goalSheetId,
        req.user.userId,
        { comments }
      );

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'REWORK_REQUEST',
        'GoalSheet',
        goalSheetId,
        null,
        { status: 'REWORK_REQUESTED', comments }
      );

      sendSuccess(res, goalSheet, 'Rework requested successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getApproval(req, res, next) {
    try {
      const { goalId } = req.params;

      const approval = await ApprovalService.getApproval(goalId);

      if (!approval) {
        return sendError(res, 'Approval not found', 404);
      }

      sendSuccess(res, approval, 'Approval retrieved successfully');
    } catch (error) {
      next(error);
    }
  }

  static async getPendingApprovals(req, res, next) {
    try {
      const { skip = 0, take = 10 } = req.query;

      const result = await ApprovalService.getPendingApprovals(
        req.user.userId,
        parseInt(skip),
        parseInt(take)
      );

      sendPaginated(
        res,
        result.approvals,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Pending approvals retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  static async getApprovalHistory(req, res, next) {
    try {
      const { goalSheetId } = req.params;
      const { skip = 0, take = 10 } = req.query;

      const result = await ApprovalService.getApprovalHistory(
        goalSheetId,
        parseInt(skip),
        parseInt(take)
      );

      sendPaginated(
        res,
        result.approvals,
        {
          skip: parseInt(skip),
          take: parseInt(take),
          total: result.total,
        },
        'Approval history retrieved successfully'
      );
    } catch (error) {
      next(error);
    }
  }

  static async bulkApproveGoals(req, res, next) {
    try {
      const { goalSheetId } = req.params;
      const { goalUpdates = {} } = req.body;

      const goalSheet = await ApprovalService.bulkApproveGoals(
        goalSheetId,
        req.user.userId,
        goalUpdates
      );

      // Log audit
      await AdminService.createAuditLog(
        req.user.userId,
        'APPROVE',
        'GoalSheet',
        goalSheetId,
        null,
        { status: 'APPROVED', goalCount: goalSheet.goals.length }
      );

      sendSuccess(res, goalSheet, 'All goals approved successfully');
    } catch (error) {
      next(error);
    }
  }
}
