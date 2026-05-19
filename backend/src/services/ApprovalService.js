import prisma from '../config/database.js';
import { AppError } from '../utils/errors.js';

export class ApprovalService {
  // Approve goal
  static async approveGoal(goalId, approverId, approvalData = {}) {
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
      include: {
        goalSheet: {
          include: {
            user: true,
          },
        },
      },
    });

    if (!goal) {
      throw new AppError('Goal not found', 404);
    }

    // Check if approval already exists
    const existingApproval = await prisma.goalApproval.findUnique({
      where: { goalId },
    });

    if (existingApproval && existingApproval.status === 'APPROVED') {
      throw new AppError('Goal already approved', 400);
    }

    // Get or create approval record
    const approval = await prisma.goalApproval.upsert({
      where: { goalId },
      update: {
        status: 'APPROVED',
        approvedAt: new Date(),
        modifiedTarget: approvalData.target || goal.target,
        modifiedWeightage: approvalData.weightage || goal.weightage,
        comments: approvalData.comments,
      },
      create: {
        goalId,
        goalSheetId: goal.goalSheetId,
        approverId,
        status: 'APPROVED',
        approvedAt: new Date(),
        initialTarget: goal.target,
        initialWeightage: goal.weightage,
        modifiedTarget: approvalData.target || goal.target,
        modifiedWeightage: approvalData.weightage || goal.weightage,
        comments: approvalData.comments,
      },
    });

    // If target or weightage modified, update goal
    if (approvalData.target || approvalData.weightage) {
      await prisma.goal.update({
        where: { id: goalId },
        data: {
          target: approvalData.target || goal.target,
          weightage: approvalData.weightage || goal.weightage,
        },
      });

      // Recalculate goal sheet total weightage
      const allGoals = await prisma.goal.findMany({
        where: { goalSheetId: goal.goalSheetId },
      });

      const newTotal = allGoals.reduce((sum, g) => sum + g.weightage, 0);

      await prisma.goalSheet.update({
        where: { id: goal.goalSheetId },
        data: { totalWeightage: newTotal },
      });
    }

    // Check if all goals in this sheet are approved
    const unapprovedGoals = await prisma.goal.findMany({
      where: {
        goalSheetId: goal.goalSheetId,
        id: {
          notIn: [
            goalId,
            ...await prisma.goalApproval.findMany({
              where: {
                goalSheetId: goal.goalSheetId,
                status: 'APPROVED',
              },
              select: { goalId: true },
            }).then(approvals => approvals.map(a => a.goalId)),
          ],
        },
      },
    });

    // If all goals approved, update goal sheet status
    if (unapprovedGoals.length === 0) {
      await prisma.goalSheet.update({
        where: { id: goal.goalSheetId },
        data: {
          status: 'APPROVED',
          approvedAt: new Date(),
          lockedAt: new Date(),
        },
      });
    }

    return approval;
  }

  // Reject goal
  static async rejectGoal(goalId, approverId, rejectionData) {
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
      include: { goalSheet: true },
    });

    if (!goal) {
      throw new AppError('Goal not found', 404);
    }

    // Create or update approval record
    const approval = await prisma.goalApproval.upsert({
      where: { goalId },
      update: {
        status: 'REJECTED',
        rejectedAt: new Date(),
        comments: rejectionData.comments,
      },
      create: {
        goalId,
        goalSheetId: goal.goalSheetId,
        approverId,
        status: 'REJECTED',
        rejectedAt: new Date(),
        initialTarget: goal.target,
        initialWeightage: goal.weightage,
        comments: rejectionData.comments,
      },
    });

    // Update goal sheet status
    await prisma.goalSheet.update({
      where: { id: goal.goalSheetId },
      data: {
        status: 'REJECTED',
        rejectedAt: new Date(),
      },
    });

    return approval;
  }

  // Request rework on goal
  static async requestRework(goalSheetId, approverId, reworkData) {
    const goalSheet = await prisma.goalSheet.findUnique({
      where: { id: goalSheetId },
      include: { goals: true },
    });

    if (!goalSheet) {
      throw new AppError('Goal sheet not found', 404);
    }

    // Update all goal approvals for this sheet to REWORK_REQUESTED
    await prisma.goalApproval.updateMany({
      where: { goalSheetId },
      data: {
        status: 'REWORK_REQUESTED',
        comments: reworkData.comments,
      },
    });

    // Update goal sheet status
    const updated = await prisma.goalSheet.update({
      where: { id: goalSheetId },
      data: {
        status: 'REWORK_REQUESTED',
      },
    });

    return updated;
  }

  // Get approval for a goal
  static async getApproval(goalId) {
    const approval = await prisma.goalApproval.findUnique({
      where: { goalId },
      include: {
        approver: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return approval;
  }

  // Get all pending approvals for a manager
  static async getPendingApprovals(managerId, skip = 0, take = 10) {
    const [approvals, total] = await Promise.all([
      prisma.goalApproval.findMany({
        where: {
          status: 'SUBMITTED',
          goalSheet: {
            user: {
              managerId,
            },
          },
        },
        skip,
        take,
        include: {
          goal: true,
          goalSheet: {
            include: {
              user: {
                select: {
                  id: true,
                  email: true,
                  firstName: true,
                  lastName: true,
                },
              },
            },
          },
          approver: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.goalApproval.count({
        where: {
          status: 'SUBMITTED',
          goalSheet: {
            user: {
              managerId,
            },
          },
        },
      }),
    ]);

    return { approvals, total };
  }

  // Get approval history for a goal sheet
  static async getApprovalHistory(goalSheetId, skip = 0, take = 10) {
    const [approvals, total] = await Promise.all([
      prisma.goalApproval.findMany({
        where: { goalSheetId },
        skip,
        take,
        include: {
          goal: true,
          approver: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
        },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.goalApproval.count({ where: { goalSheetId } }),
    ]);

    return { approvals, total };
  }

  // Bulk approve goals in a goal sheet
  static async bulkApproveGoals(goalSheetId, approverId, goalUpdates = {}) {
    const goalSheet = await prisma.goalSheet.findUnique({
      where: { id: goalSheetId },
      include: { goals: true },
    });

    if (!goalSheet) {
      throw new AppError('Goal sheet not found', 404);
    }

    // Approve each goal
    for (const goal of goalSheet.goals) {
      const goalUpdate = goalUpdates[goal.id] || {};
      await this.approveGoal(goal.id, approverId, goalUpdate);
    }

    // Fetch updated goal sheet
    const updated = await prisma.goalSheet.findUnique({
      where: { id: goalSheetId },
      include: {
        goals: true,
        approvals: true,
      },
    });

    return updated;
  }
}
