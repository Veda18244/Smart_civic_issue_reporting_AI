import { Response } from 'express';
import { AuthenticatedRequest } from '../middlewares/authMiddleware';
import prisma from '../config/db';

// 1. Fetch authenticated user profile details & calculate badging
export async function getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    if (!userId) {
      res.status(401).json({ error: 'Unauthorized user context' });
      return;
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        _count: {
          select: {
            reports: true,
            votes: true,
          },
        },
      },
    });

    if (!user) {
      res.status(404).json({ error: 'User profile not found in database' });
      return;
    }

    // Dynamic Badge Calculation based on contribution points
    let badge = 'Active Citizen';
    if (user.points >= 100) {
      badge = 'Civic Hero';
    } else if (user.points >= 50) {
      badge = 'Community Guardian';
    } else if (user.points >= 20) {
      badge = 'Local Watch';
    }

    res.json({
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      avatarUrl: user.avatarUrl,
      role: user.role,
      points: user.points,
      createdAt: user.createdAt,
      badge,
      stats: {
        reportsCount: user._count.reports,
        votesCount: user._count.votes,
      },
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to retrieve profile data' });
  }
}

// 2. Update user profile information
export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const userId = req.user?.id;
    const { fullName, avatarUrl } = req.body;

    if (!userId) {
      res.status(401).json({ error: 'Unauthorized user context' });
      return;
    }

    if (!fullName) {
      res.status(400).json({ error: 'Name is required' });
      return;
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        fullName,
        avatarUrl,
      },
    });

    res.json(updated);
  } catch (error: any) {
    res.status(500).json({ error: error.message || 'Failed to update profile' });
  }
}
