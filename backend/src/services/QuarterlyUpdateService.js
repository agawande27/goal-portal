import prisma from '../config/database.js';
import { AppError } from '../utils/errors.js';
import { GoalService } from './GoalService.js';

export class QuarterlyUpdateService {
  // Create or update quarterly achievement
  static async recordAchievement(goalId, cycleId, achievementData) {
    const { achievement, status, comments } = achievementData;

    const goal = await prisma.goal.findUnique({
      where: { id: goalId },
      include: { goalSheet: true },
    });

    if (!goal) {
      throw new AppError('Goal not found', 404);
    }

    const cycle = await prisma.cycle.findUnique({
      where: { id: cycleId },
    });

    if (!cycle) {
      throw new AppError('Cycle not found', 404);
    }

    // Calculate progress score
    const progressScore = GoalService.calculateProgressScore(
      goal.uomType,
      goal.target,
      achievement
    );

    // Create or update quarterly update
    const quarterlyUpdate = await prisma.quarterlyUpdate.upsert({
      where: {
        goalId_cycleId: { goalId, cycleId },
      },
      update: {
        achievement,
        status,
        progressScore,
        updatedAt: new Date(),
      },
      create: {
        goalId,
        goalSheetId: goal.goalSheetId,
        cycleId,
        achievement,
        status,
        progressScore,
      },
      include: {
        goal: true,
        cycle: true,
        comments: true,
      },
    });

    return quarterlyUpdate;
  }

  // Add comment to quarterly update
  static async addComment(quarterlyUpdateId, userId, comment) {
    const quarterlyUpdate = await prisma.quarterlyUpdate.findUnique({
      where: { id: quarterlyUpdateId },
    });

    if (!quarterlyUpdate) {
      throw new AppError('Quarterly update not found', 404);
    }

    const newComment = await prisma.checkinComment.create({
      data: {
        quarterlyUpdateId,
        commentedById: userId,
        comment,
      },
      include: {
        commentedBy: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
    });

    return newComment;
  }

  // Get quarterly update with comments
  static async getQuarterlyUpdate(goalId, cycleId) {
    const quarterlyUpdate = await prisma.quarterlyUpdate.findUnique({
      where: {
        goalId_cycleId: { goalId, cycleId },
      },
      include: {
        goal: {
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
          },
        },
        cycle: true,
        comments: {
          include: {
            commentedBy: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    return quarterlyUpdate;
  }

  // Get all quarterly updates for an employee in a cycle
  static async getEmployeeQuarterlyUpdates(userId, cycleId) {
    const goalSheets = await prisma.goalSheet.findMany({
      where: { userId, cycleId },
    });

    const goalSheetIds = goalSheets.map(gs => gs.id);

    const quarterlyUpdates = await prisma.quarterlyUpdate.findMany({
      where: {
        goalSheetId: { in: goalSheetIds },
        cycleId,
      },
      include: {
        goal: true,
        cycle: true,
        comments: {
          include: {
            commentedBy: {
              select: {
                id: true,
                email: true,
                firstName: true,
                lastName: true,
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    return quarterlyUpdates;
  }

  // Get quarterly updates for team (manager view)
  static async getTeamQuarterlyUpdates(managerId, cycleId, skip = 0, take = 10) {
    const [updates, total] = await Promise.all([
      prisma.quarterlyUpdate.findMany({
        where: {
          cycle: { id: cycleId },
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
          cycle: true,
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
          comments: true,
        },
        orderBy: { updatedAt: 'desc' },
      }),
      prisma.quarterlyUpdate.count({
        where: {
          cycle: { id: cycleId },
          goalSheet: {
            user: {
              managerId,
            },
          },
        },
      }),
    ]);

    return { updates, total };
  }

  // Get dashboard data for employee
  static async getEmployeeDashboard(userId) {
    const goalSheets = await prisma.goalSheet.findMany({
      where: { userId },
      include: {
        cycle: true,
        goals: true,
      },
    });

    const stats = {
      totalGoals: goalSheets.reduce((sum, gs) => sum + gs.goals.length, 0),
      completedGoals: 0,
      onTrackGoals: 0,
      notStartedGoals: 0,
      approvedGoalSheets: goalSheets.filter(gs => gs.status === 'APPROVED').length,
      draftGoalSheets: goalSheets.filter(gs => gs.status === 'DRAFT').length,
    };

    // Get latest quarterly updates
    const latestUpdates = await prisma.quarterlyUpdate.findMany({
      where: {
        goalSheet: { userId },
      },
      distinct: ['goalId'],
      orderBy: { createdAt: 'desc' },
      include: {
        goal: true,
        cycle: true,
      },
    });

    latestUpdates.forEach(update => {
      if (update.status === 'COMPLETED') stats.completedGoals++;
      else if (update.status === 'ON_TRACK') stats.onTrackGoals++;
      else if (update.status === 'NOT_STARTED') stats.notStartedGoals++;
    });

    return {
      stats,
      recentGoalSheets: goalSheets.slice(0, 5),
      latestUpdates: latestUpdates.slice(0, 5),
    };
  }

  // Get dashboard data for manager
  static async getManagerDashboard(managerId) {
    const employees = await prisma.user.findMany({
      where: { managerId },
      include: {
        goalSheets: {
          include: {
            goals: true,
            cycle: true,
          },
        },
      },
    });

    const stats = {
      totalEmployees: employees.length,
      goalsApprovedCount: 0,
      goalsPendingApprovalCount: 0,
      completionRate: 0,
      teamGoals: 0,
    };

    let totalCompleted = 0;
    let totalGoals = 0;

    employees.forEach(emp => {
      emp.goalSheets.forEach(gs => {
        stats.teamGoals += gs.goals.length;
        totalGoals += gs.goals.length;
        if (gs.status === 'APPROVED') stats.goalsApprovedCount++;
        else if (gs.status === 'SUBMITTED') stats.goalsPendingApprovalCount++;
      });
    });

    // Get completion stats from quarterly updates
    const updates = await prisma.quarterlyUpdate.findMany({
      where: {
        goalSheet: {
          user: {
            managerId,
          },
        },
      },
    });

    totalCompleted = updates.filter(u => u.status === 'COMPLETED').length;
    stats.completionRate = totalGoals > 0 ? Math.round((totalCompleted / totalGoals) * 100) : 0;

    return {
      stats,
      employees,
    };
  }

  // Get quarterly progress report
  static async getQuarterlyReport(cycleId, skip = 0, take = 10) {
    const [updates, total] = await Promise.all([
      prisma.quarterlyUpdate.findMany({
        where: { cycleId },
        skip,
        take,
        include: {
          goal: {
            include: {
              goalSheet: {
                include: {
                  user: {
                    select: {
                      id: true,
                      email: true,
                      firstName: true,
                      lastName: true,
                      department: true,
                    },
                  },
                },
              },
            },
          },
          cycle: true,
        },
        orderBy: { createdAt: 'desc' },
      }),
      prisma.quarterlyUpdate.count({ where: { cycleId } }),
    ]);

    return { updates, total };
  }
}
