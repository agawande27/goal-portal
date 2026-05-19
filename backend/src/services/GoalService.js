import prisma from '../config/database.js';
import { AppError } from '../utils/errors.js';

export class GoalService {
  // Create goal sheet for a user in a cycle
  static async createGoalSheet(userId, cycleId) {
    // Check if cycle exists
    const cycle = await prisma.cycle.findUnique({
      where: { id: cycleId },
    });

    if (!cycle) {
      throw new AppError('Cycle not found', 404);
    }

    // Check if goal sheet already exists for this user-cycle combination
    const existingSheet = await prisma.goalSheet.findUnique({
      where: {
        userId_cycleId: { userId, cycleId },
      },
    });

    if (existingSheet) {
      return existingSheet;
    }

    // Create goal sheet
    const goalSheet = await prisma.goalSheet.create({
      data: {
        userId,
        cycleId,
        status: 'DRAFT',
      },
      include: {
        goals: true,
        cycle: true,
      },
    });

    return goalSheet;
  }

  // Add goal to goal sheet
  static async addGoal(goalSheetId, goalData) {
    const { thrustArea, title, description, uomType, target, weightage } = goalData;

    // Get goal sheet with current goals
    const goalSheet = await prisma.goalSheet.findUnique({
      where: { id: goalSheetId },
      include: { goals: true },
    });

    if (!goalSheet) {
      throw new AppError('Goal sheet not found', 404);
    }

    if (goalSheet.status !== 'DRAFT' && goalSheet.status !== 'REWORK_REQUESTED') {
      throw new AppError('Cannot add goals to locked or submitted goal sheet', 400);
    }

    // Validate: maximum 8 goals
    if (goalSheet.goals.length >= 8) {
      throw new AppError('Maximum 8 goals allowed per goal sheet', 400);
    }

    // Validate: minimum weightage 10%
    if (weightage < 10 || weightage > 100) {
      throw new AppError('Weightage must be between 10% and 100%', 400);
    }

    // Check total weightage
    const totalWeightage = goalSheet.goals.reduce((sum, g) => sum + g.weightage, 0) + weightage;
    if (totalWeightage > 100) {
      throw new AppError(`Total weightage would exceed 100% (current: ${totalWeightage}%)`, 400);
    }

    // Create goal
    const goal = await prisma.goal.create({
      data: {
        goalSheetId,
        createdById: goalSheet.userId,
        thrustArea,
        title,
        description,
        uomType,
        target,
        weightage,
      },
    });

    // Update goal sheet total weightage
    await prisma.goalSheet.update({
      where: { id: goalSheetId },
      data: {
        totalWeightage: totalWeightage,
      },
    });

    return goal;
  }

  // Update goal
  static async updateGoal(goalId, updateData) {
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
      include: { goalSheet: true },
    });

    if (!goal) {
      throw new AppError('Goal not found', 404);
    }

    // Check if goal sheet is locked
    if (goal.goalSheet.status === 'LOCKED' || goal.goalSheet.status === 'APPROVED') {
      throw new AppError('Cannot update goals in locked goal sheet', 400);
    }

    // If updating weightage, check total
    if (updateData.weightage !== undefined) {
      const otherGoals = await prisma.goal.findMany({
        where: { goalSheetId: goal.goalSheetId, id: { not: goalId } },
      });

      const totalWeightage = otherGoals.reduce((sum, g) => sum + g.weightage, 0) + updateData.weightage;
      
      if (totalWeightage > 100) {
        throw new AppError(`Total weightage would exceed 100% (would be: ${totalWeightage}%)`, 400);
      }

      if (updateData.weightage < 10) {
        throw new AppError('Weightage must be at least 10%', 400);
      }

      // Update goal sheet total weightage
      await prisma.goalSheet.update({
        where: { id: goal.goalSheetId },
        data: { totalWeightage },
      });
    }

    // Update goal
    const updatedGoal = await prisma.goal.update({
      where: { id: goalId },
      data: updateData,
    });

    return updatedGoal;
  }

  // Delete goal
  static async deleteGoal(goalId) {
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
      include: { goalSheet: true },
    });

    if (!goal) {
      throw new AppError('Goal not found', 404);
    }

    if (goal.goalSheet.status !== 'DRAFT' && goal.goalSheet.status !== 'REWORK_REQUESTED') {
      throw new AppError('Cannot delete goals from submitted goal sheet', 400);
    }

    // Delete goal
    await prisma.goal.delete({
      where: { id: goalId },
    });

    // Recalculate total weightage
    const remainingGoals = await prisma.goal.findMany({
      where: { goalSheetId: goal.goalSheetId },
    });

    const newTotal = remainingGoals.reduce((sum, g) => sum + g.weightage, 0);

    await prisma.goalSheet.update({
      where: { id: goal.goalSheetId },
      data: { totalWeightage: newTotal },
    });

    return { message: 'Goal deleted successfully' };
  }

  // Get goal sheet with goals
  static async getGoalSheet(goalSheetId) {
    const goalSheet = await prisma.goalSheet.findUnique({
      where: { id: goalSheetId },
      include: {
        goals: {
          include: {
            approvals: true,
          },
        },
        cycle: true,
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        approvals: true,
      },
    });

    if (!goalSheet) {
      throw new AppError('Goal sheet not found', 404);
    }

    return goalSheet;
  }

  // Get all goal sheets for a user
  static async getUserGoalSheets(userId, skip = 0, take = 10) {
    const [goalSheets, total] = await Promise.all([
      prisma.goalSheet.findMany({
        where: { userId },
        skip,
        take,
        include: {
          cycle: true,
          goals: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.goalSheet.count({ where: { userId } }),
    ]);

    return { goalSheets, total };
  }

  // Get team goal sheets for manager
  static async getTeamGoalSheets(managerId, cycleId = null, skip = 0, take = 10) {
    const where = {
      user: {
        managerId,
      },
      ...(cycleId && { cycleId }),
    };

    const [goalSheets, total] = await Promise.all([
      prisma.goalSheet.findMany({
        where,
        skip,
        take,
        include: {
          cycle: true,
          goals: true,
          user: {
            select: {
              id: true,
              email: true,
              firstName: true,
              lastName: true,
            },
          },
          approvals: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.goalSheet.count({ where }),
    ]);

    return { goalSheets, total };
  }

  // Submit goal sheet
  static async submitGoalSheet(goalSheetId, userId) {
    const goalSheet = await prisma.goalSheet.findUnique({
      where: { id: goalSheetId },
      include: { goals: true },
    });

    if (!goalSheet) {
      throw new AppError('Goal sheet not found', 404);
    }

    if (goalSheet.userId !== userId) {
      throw new AppError('Unauthorized', 403);
    }

    // Validate: total weightage must be exactly 100%
    if (goalSheet.totalWeightage !== 100) {
      throw new AppError(`Total weightage must be exactly 100% (currently ${goalSheet.totalWeightage}%)`, 400);
    }

    // Validate: must have at least one goal
    if (goalSheet.goals.length === 0) {
      throw new AppError('Goal sheet must have at least one goal', 400);
    }

    // Update status to SUBMITTED
    const updated = await prisma.goalSheet.update({
      where: { id: goalSheetId },
      data: {
        status: 'SUBMITTED',
        submittedAt: new Date(),
      },
      include: {
        goals: true,
        cycle: true,
      },
    });

    return updated;
  }

  // Get single goal
  static async getGoal(goalId) {
    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
      include: {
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
        approvals: true,
        quarterlyUpdates: true,
      },
    });

    if (!goal) {
      throw new AppError('Goal not found', 404);
    }

    return goal;
  }

  // Calculate progress score based on UoM type
  static calculateProgressScore(uomType, target, achievement) {
    if (achievement === null || achievement === undefined) return null;

    switch (uomType) {
      case 'NUMERIC':
      case 'PERCENTAGE':
        // Min Type: Achievement / Target
        return (achievement / target) * 100;

      case 'TIMELINE':
        // Timeline: Deadline vs completion date
        // This would require date comparison, return 0 for now, handle in quarterly update
        return 0;

      case 'ZERO_BASED':
        // If achievement = 0 → 100%, Else → 0%
        return achievement === 0 ? 100 : 0;

      default:
        return 0;
    }
  }
}
