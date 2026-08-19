import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import prisma from '../config/db';
import { Status, Severity } from '@prisma/client';

// 1. Update report status & record timeline event
export async function updateReportStatus(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const { status, notes, resolvedImageUrl } = req.body;
    const adminUser = req.user;

    if (!adminUser || adminUser.role !== 'ADMIN') {
      res.status(403).json({ error: 'Access forbidden: Administrator access required' });
      return;
    }

    if (!status || !Object.values(Status).includes(status)) {
      res.status(400).json({ error: 'Invalid status supplied' });
      return;
    }

    const updated = await prisma.$transaction(async (tx) => {
      const updateData: any = { status };

      if (status === Status.RESOLVED) {
        updateData.resolvedAt = new Date();
        if (resolvedImageUrl) {
          updateData.resolvedImageUrl = resolvedImageUrl;
        }
      }

      const report = await tx.report.update({
        where: { id },
        data: updateData,
      });

      await tx.statusTimeline.create({
        data: {
          reportId: id,
          status,
          notes: notes || `Status updated to ${status} by department administrator.`,
        },
      });

      return report;
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update status' });
  }
}

// 2. Override issue priority/severity
export async function updateReportPriority(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const { severity } = req.body;
    const adminUser = req.user;

    if (!adminUser || adminUser.role !== 'ADMIN') {
      res.status(403).json({ error: 'Access forbidden: Administrator access required' });
      return;
    }

    if (!severity || !Object.values(Severity).includes(severity)) {
      res.status(400).json({ error: 'Invalid severity value supplied' });
      return;
    }

    const updated = await prisma.report.update({
      where: { id },
      data: { severity: severity as Severity },
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update priority' });
  }
}
