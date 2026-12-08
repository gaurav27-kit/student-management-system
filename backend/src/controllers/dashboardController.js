import prisma from '../config/db.js';
import { STATUS_VALUES } from '../validators/studentValidator.js';

/**
 * GET /api/dashboard/stats
 * Returns overall student counts, status breakdown, department breakdown, and recent students.
 */
export const getDashboardStats = async (req, res, next) => {
  try {
    const [totalStudents, statusGroups, departmentGroups, recentStudents] =
      await Promise.all([
        prisma.student.count(),
        prisma.student.groupBy({
          by: ['status'],
          _count: { _all: true },
        }),
        prisma.student.groupBy({
          by: ['department'],
          _count: { _all: true },
          orderBy: { department: 'asc' },
        }),
        prisma.student.findMany({
          take: 5,
          orderBy: { createdAt: 'desc' },
        }),
      ]);

    const statusCounts = Object.fromEntries(
      STATUS_VALUES.map((status) => [status, 0])
    );

    for (const group of statusGroups) {
      statusCounts[group.status] = group._count._all;
    }

    const statusBreakdown = STATUS_VALUES.map((status) => ({
      status,
      count: statusCounts[status],
    }));

    const departmentBreakdown = departmentGroups.map((group) => ({
      department: group.department,
      count: group._count._all,
    }));

    return res.status(200).json({
      success: true,
      data: {
        totalStudents,
        activeStudents: statusCounts.Active,
        inactiveStudents: statusCounts.Inactive,
        graduatedStudents: statusCounts.Graduated,
        suspendedStudents: statusCounts.Suspended,
        totalDepartments: departmentBreakdown.length,
        departmentBreakdown,
        statusBreakdown,
        recentStudents,
      },
    });
  } catch (error) {
    return next(error);
  }
};
