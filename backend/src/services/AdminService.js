import prisma from '../config/database.js';
import { AppError } from '../utils/errors.js';

export class AdminService {
  // Create cycle
  static async createCycle(cycleData) {
    const { type, name, startDate, endDate } = cycleData;

    // Check if cycle of this type already exists
    const existingCycle = await prisma.cycle.findFirst({
      where: { type, startDate: { lte: new Date(endDate) }, endDate: { gte: new Date(startDate) } },
    });

    if (existingCycle) {
      throw new AppError('Cycle with overlapping dates already exists', 409);
    }

    const cycle = await prisma.cycle.create({
      data: {
        type,
        name,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
      },
    });

    return cycle;
  }

  // Get all cycles
  static async getCycles(skip = 0, take = 10) {
    const [cycles, total] = await Promise.all([
      prisma.cycle.findMany({
        skip,
        take,
        include: {
          goalSheets: { select: { id: true } },
          quarterlyUpdates: { select: { id: true } },
        },
        orderBy: { startDate: 'desc' },
      }),
      prisma.cycle.count(),
    ]);

    return {
      cycles: cycles.map(c => ({
        ...c,
        goalSheetCount: c.goalSheets.length,
        updateCount: c.quarterlyUpdates.length,
      })),
      total,
    };
  }

  // Activate cycle
  static async activateCycle(cycleId) {
    // Deactivate previous cycle of same type first
    const cycle = await prisma.cycle.findUnique({
      where: { id: cycleId },
    });

    if (!cycle) {
      throw new AppError('Cycle not found', 404);
    }

    // Deactivate other cycles of same type
    await prisma.cycle.updateMany({
      where: { type: cycle.type, isActive: true },
      data: { isActive: false },
    });

    // Activate this cycle
    const updated = await prisma.cycle.update({
      where: { id: cycleId },
      data: { isActive: true },
    });

    return updated;
  }

  // Unlock goal sheet (admin only)
  static async unlockGoalSheet(goalSheetId) {
    const goalSheet = await prisma.goalSheet.findUnique({
      where: { id: goalSheetId },
    });

    if (!goalSheet) {
      throw new AppError('Goal sheet not found', 404);
    }

    const updated = await prisma.goalSheet.update({
      where: { id: goalSheetId },
      data: {
        status: 'DRAFT',
        lockedAt: null,
        approvedAt: null,
      },
    });

    return updated;
  }

  // Get audit logs
  static async getAuditLogs(filter = {}, skip = 0, take = 50) {
    const where = {};

    if (filter.userId) where.userId = filter.userId;
    if (filter.actionType) where.actionType = filter.actionType;
    if (filter.entityType) where.entityType = filter.entityType;
    if (filter.startDate || filter.endDate) {
      where.createdAt = {};
      if (filter.startDate) where.createdAt.gte = new Date(filter.startDate);
      if (filter.endDate) where.createdAt.lte = new Date(filter.endDate);
    }

    const [logs, total] = await Promise.all([
      prisma.auditLog.findMany({
        where,
        skip,
        take,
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
        orderBy: { createdAt: 'desc' },
      }),
      prisma.auditLog.count({ where }),
    ]);

    return { logs, total };
  }

  // Create audit log entry
  static async createAuditLog(userId, actionType, entityType, entityId, oldValues = null, newValues = null) {
    const auditLog = await prisma.auditLog.create({
      data: {
        userId,
        actionType,
        entityType,
        entityId,
        oldValues,
        newValues,
      },
    });

    return auditLog;
  }

  // Get completion report
  static async getCompletionReport(cycleId) {
    const cycle = await prisma.cycle.findUnique({
      where: { id: cycleId },
      include: {
        goalSheets: {
          include: {
            goals: true,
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
    });

    if (!cycle) {
      throw new AppError('Cycle not found', 404);
    }

    // Calculate stats
    const report = {
      cycleName: cycle.name,
      cycleType: cycle.type,
      startDate: cycle.startDate,
      endDate: cycle.endDate,
      totalEmployees: cycle.goalSheets.length,
      totalGoals: 0,
      completedGoals: 0,
      onTrackGoals: 0,
      notStartedGoals: 0,
      employeeReports: [],
    };

    // Get quarterly updates
    const updates = await prisma.quarterlyUpdate.findMany({
      where: { cycleId },
    });

    for (const goalSheet of cycle.goalSheets) {
      report.totalGoals += goalSheet.goals.length;

      const employeeGoals = goalSheet.goals;
      const employeeUpdates = updates.filter(u => employeeGoals.some(g => g.id === u.goalId));

      let completed = 0;
      let onTrack = 0;
      let notStarted = 0;

      employeeUpdates.forEach(u => {
        if (u.status === 'COMPLETED') completed++;
        else if (u.status === 'ON_TRACK') onTrack++;
        else if (u.status === 'NOT_STARTED') notStarted++;
      });

      report.completedGoals += completed;
      report.onTrackGoals += onTrack;
      report.notStartedGoals += notStarted;

      report.employeeReports.push({
        employee: goalSheet.user,
        goalCount: employeeGoals.length,
        completedCount: completed,
        onTrackCount: onTrack,
        notStartedCount: notStarted,
        completionRate: employeeGoals.length > 0 ? Math.round((completed / employeeGoals.length) * 100) : 0,
      });
    }

    report.overallCompletionRate = report.totalGoals > 0 ? Math.round((report.completedGoals / report.totalGoals) * 100) : 0;

    return report;
  }

  // Export data to CSV format
  static async exportCycleDataCSV(cycleId) {
    const cycle = await prisma.cycle.findUnique({
      where: { id: cycleId },
      include: {
        goalSheets: {
          include: {
            goals: {
              include: {
                approvals: true,
              },
            },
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
    });

    if (!cycle) {
      throw new AppError('Cycle not found', 404);
    }

    let csv = 'Employee Email,Employee Name,Department,Goal Title,Thrust Area,UoM Type,Target,Weightage,Status\n';

    for (const goalSheet of cycle.goalSheets) {
      for (const goal of goalSheet.goals) {
        csv += `"${goalSheet.user.email}","${goalSheet.user.firstName} ${goalSheet.user.lastName}","${goalSheet.user.department || ''}","${goal.title}","${goal.thrustArea}","${goal.uomType}","${goal.target}","${goal.weightage}","${goalSheet.status}"\n`;
      }
    }

    return csv;
  }

  // Get user management data
  static async getUserStats() {
    const [employees, managers, admins, total] = await Promise.all([
      prisma.user.count({ where: { role: 'EMPLOYEE' } }),
      prisma.user.count({ where: { role: 'MANAGER' } }),
      prisma.user.count({ where: { role: 'ADMIN' } }),
      prisma.user.count(),
    ]);

    return {
      total,
      employees,
      managers,
      admins,
    };
  }

  // Get dashboard overview
  static async getDashboardOverview() {
    const [totalUsers, activeCycles, totalGoalSheets, totalUpdates] = await Promise.all([
      prisma.user.count(),
      prisma.cycle.count({ where: { isActive: true } }),
      prisma.goalSheet.count(),
      prisma.quarterlyUpdate.count(),
    ]);

    const recentAuditLogs = await prisma.auditLog.findMany({
      take: 10,
      include: {
        user: {
          select: {
            email: true,
            firstName: true,
            lastName: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    const completedGoalSheets = await prisma.goalSheet.count({
      where: { status: 'APPROVED' },
    });

    return {
      totalUsers,
      activeCycles,
      totalGoalSheets,
      completedGoalSheets,
      completionRate: totalGoalSheets > 0 ? Math.round((completedGoalSheets / totalGoalSheets) * 100) : 0,
      totalUpdates,
      recentActivity: recentAuditLogs,
    };
  }
}
