import { Request, Response } from 'express';
import prisma from '../config/db';
import { Status, Severity } from '@prisma/client';

// 1. Fetch general municipal complaint status and category metrics
export async function getGeneralAnalytics(req: Request, res: Response): Promise<void> {
  try {
    const totalReports = await prisma.report.count();
    const pendingReports = await prisma.report.count({
      where: { status: Status.PENDING },
    });
    const resolvedReports = await prisma.report.count({
      where: { status: Status.RESOLVED },
    });
    const inProgressReports = await prisma.report.count({
      where: { status: Status.IN_PROGRESS },
    });
    const criticalReports = await prisma.report.count({
      where: { severity: Severity.CRITICAL, status: { not: Status.RESOLVED } },
    });

    // Grouping by category
    const categoryStats = await prisma.report.groupBy({
      by: ['category'],
      _count: {
        id: true,
      },
    });

    const categoryDistribution = categoryStats.map((item) => ({
      category: item.category,
      count: item._count.id,
    }));

    res.json({
      summary: {
        total: totalReports,
        pending: pendingReports,
        inProgress: inProgressReports,
        resolved: resolvedReports,
        critical: criticalReports,
      },
      categoryDistribution,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch analytics summary' });
  }
}

// 2. Compute Ward-by-Ward scorecard metrics for Public Accountability Dashboard
export async function getWardAccountabilityStats(req: Request, res: Response): Promise<void> {
  try {
    const wards = await prisma.ward.findMany({
      include: {
        reports: true,
      },
    });

    const wardStats = wards.map((ward) => {
      const total = ward.reports.length;
      const resolved = ward.reports.filter((r) => r.status === Status.RESOLVED).length;
      const pending = ward.reports.filter((r) => r.status === Status.PENDING).length;
      const critical = ward.reports.filter((r) => r.severity === Severity.CRITICAL && r.status !== Status.RESOLVED).length;
      const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 100;

      return {
        id: ward.id,
        name: ward.name,
        constituency: ward.constituency,
        mlaName: ward.mlaName,
        councillorName: ward.councillorName,
        responsibleDepartment: ward.responsibleDepartment,
        totalIssues: total,
        pendingIssues: pending,
        resolvedIssues: resolved,
        criticalIssues: critical,
        resolutionRate,
      };
    });

    res.json(wardStats);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to calculate ward statistics' });
  }
}
