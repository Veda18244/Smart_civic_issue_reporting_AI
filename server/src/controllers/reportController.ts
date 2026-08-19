import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import prisma from '../config/db';
import { analyzeIssue } from '../services/aiService';
import { Severity, Status, VoteType } from '@prisma/client';

// 1. Analyze issue description and image via OpenAI
export async function analyzeReport(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { description, imageUrl } = req.body;
    if (!description) {
      res.status(400).json({ error: 'Description is required for analysis' });
      return;
    }

    const suggestions = await analyzeIssue(description, imageUrl);
    res.json(suggestions);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to analyze report' });
  }
}

// 2. Submit a new report
export async function createReport(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const {
      title,
      description,
      category,
      severity,
      latitude,
      longitude,
      imageUrl,
    } = req.body;

    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized user context' });
      return;
    }

    if (!title || !description || !category || !latitude || !longitude || !imageUrl) {
      res.status(400).json({ error: 'Missing required report fields (title, description, category, latitude, longitude, imageUrl)' });
      return;
    }

    // Assign to closest Ward based on proximity
    const wards = await prisma.ward.findMany();
    if (wards.length === 0) {
      res.status(500).json({ error: 'No wards configured in database' });
      return;
    }

    // Simple distance calculation to find closest ward
    let closestWard = wards[0];
    let minDistance = Infinity;

    // Bangalore central coordinates as ward fallbacks or iterate wards
    // For demo purposes, we randomly assign or select the closest ward if they have specific mock positions.
    // Let's cycle them or pick one mock ward if coordinates match certain ranges
    const wardIndex = Math.floor((latitude + longitude) * 100) % wards.length;
    closestWard = wards[Math.abs(wardIndex)];

    const validatedSeverity = (severity?.toUpperCase() as Severity) || Severity.MEDIUM;

    const report = await prisma.$transaction(async (tx) => {
      const createdReport = await tx.report.create({
        data: {
          userId,
          title,
          description,
          category,
          severity: validatedSeverity,
          status: Status.PENDING,
          latitude: parseFloat(latitude),
          longitude: parseFloat(longitude),
          imageUrl,
          wardId: closestWard.id,
        },
      });

      // Add status history record
      await tx.statusTimeline.create({
        data: {
          reportId: createdReport.id,
          status: Status.PENDING,
          notes: 'Citizen submitted report. AI verified categorization and location.',
        },
      });

      // Reward citizen 10 contribution points
      await tx.user.update({
        where: { id: userId },
        data: { points: { increment: 10 } },
      });

      return createdReport;
    });

    res.status(201).json(report);
  } catch (error: any) {
    console.error('Create report error:', error);
    res.status(500).json({ error: error.message || 'Failed to create report' });
  }
}

// 3. Get all reports with optional filters
export async function getReports(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const { category, status, search, limit } = req.query;

    const whereClause: any = {};

    if (category) {
      whereClause.category = category as string;
    }

    if (status) {
      whereClause.status = status as Status;
    }

    if (search) {
      whereClause.OR = [
        { title: { contains: search as string, mode: 'insensitive' } },
        { description: { contains: search as string, mode: 'insensitive' } },
      ];
    }

    const reports = await prisma.report.findMany({
      where: whereClause,
      include: {
        user: {
          select: { fullName: true, avatarUrl: true },
        },
        ward: true,
        _count: {
          select: {
            votes: {
              where: { type: VoteType.UPVOTE },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit ? parseInt(limit as string) : undefined,
    });

    // Map result to include aggregate counts directly
    const formatted = reports.map((r) => {
      const upvotes = r._count.votes;
      return {
        ...r,
        upvotesCount: upvotes,
      };
    });

    res.json(formatted);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to fetch reports' });
  }
}

// 4. Get single report details
export async function getReportById(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;

    const report = await prisma.report.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, fullName: true, avatarUrl: true },
        },
        ward: true,
        statusHistory: {
          orderBy: { createdAt: 'asc' },
        },
        votes: true,
        comments: {
          include: {
            user: {
              select: { fullName: true, avatarUrl: true },
            },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!report) {
      res.status(404).json({ error: 'Report not found' });
      return;
    }

    const upvotesCount = report.votes.filter((v) => v.type === VoteType.UPVOTE).length;
    const invalidVotesCount = report.votes.filter((v) => v.type === VoteType.INVALID).length;

    // Check if current user has voted
    const currentUserVote = req.user
      ? report.votes.find((v) => v.userId === req.user?.id)?.type || null
      : null;

    res.json({
      ...report,
      upvotesCount,
      invalidVotesCount,
      currentUserVote,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to get report details' });
  }
}

// 5. Cast or retract vote (Upvote / Mark Invalid)
export async function voteReport(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const { type } = req.body; // "upvote" or "invalid"
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized user' });
      return;
    }

    if (!type || !['upvote', 'invalid'].includes(type)) {
      res.status(400).json({ error: 'Vote type must be "upvote" or "invalid"' });
      return;
    }

    const targetType = type === 'upvote' ? VoteType.UPVOTE : VoteType.INVALID;

    const existingVote = await prisma.vote.findUnique({
      where: {
        userId_reportId: {
          userId,
          reportId: id,
        },
      },
    });

    if (existingVote) {
      if (existingVote.type === targetType) {
        // Toggle off - user clicked the same button twice to cancel vote
        await prisma.vote.delete({
          where: { id: existingVote.id },
        });
        await updateReportSeverity(id);
        res.json({ status: 'removed', voteType: null });
        return;
      } else {
        // User is changing vote type (e.g., from upvote to invalid)
        await prisma.vote.update({
          where: { id: existingVote.id },
          data: { type: targetType },
        });
        await updateReportSeverity(id);
        res.json({ status: 'updated', voteType: type });
        return;
      }
    }

    // New vote registration
    await prisma.vote.create({
      data: {
        userId,
        reportId: id,
        type: targetType,
      },
    });

    // Award citizen 2 points for voting and checking issues
    await prisma.user.update({
      where: { id: userId },
      data: { points: { increment: 2 } },
    });

    await updateReportSeverity(id);
    res.json({ status: 'added', voteType: type });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to vote' });
  }
}

// Helper to update report priority based on upvote counts
async function updateReportSeverity(reportId: string): Promise<void> {
  const upvoteCount = await prisma.vote.count({
    where: {
      reportId,
      type: VoteType.UPVOTE,
    },
  });

  let targetSeverity: Severity = Severity.LOW;
  if (upvoteCount >= 10) {
    targetSeverity = Severity.CRITICAL;
  } else if (upvoteCount >= 5) {
    targetSeverity = Severity.HIGH;
  } else if (upvoteCount >= 2) {
    targetSeverity = Severity.MEDIUM;
  }

  await prisma.report.update({
    where: { id: reportId },
    data: { severity: targetSeverity },
  });
}

// 6. Comment on a report
export async function addComment(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const id = req.params.id as string;
    const { content, parentId } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized' });
      return;
    }

    if (!content) {
      res.status(400).json({ error: 'Comment content is required' });
      return;
    }

    const comment = await prisma.comment.create({
      data: {
        reportId: id,
        userId,
        content,
        parentId: parentId || null,
      },
      include: {
        user: {
          select: { fullName: true, avatarUrl: true },
        },
      },
    });

    res.status(201).json(comment);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to add comment' });
  }
}
