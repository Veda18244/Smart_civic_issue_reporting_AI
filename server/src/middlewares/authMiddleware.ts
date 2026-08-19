import { Request, Response, NextFunction } from 'express';
import { isMock, auth } from '../config/firebase';
import prisma from '../config/db';

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;
    email: string;
    fullName: string;
    role: 'CITIZEN' | 'ADMIN';
  };
}

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction): Promise<void> {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Unauthorized: Missing or invalid token format' });
    return;
  }

  const token = authHeader.split(' ')[1];

  // Development Bypass/Mock Mode
  if (isMock) {
    let uid = token;
    if (token === 'admin-token') {
      uid = 'mock-admin-uid-12345';
    } else if (token === 'citizen-token') {
      uid = 'mock-citizen-uid-67890';
    } else if (token === 'citizen2-token') {
      uid = 'mock-citizen-uid-abcde';
    }

    try {
      let dbUser = await prisma.user.findUnique({
        where: { id: uid },
      });

      if (!dbUser) {
        dbUser = await prisma.user.create({
          data: {
            id: uid,
            email: `${uid}@mock.civicai.org`,
            fullName: uid === 'mock-admin-uid-12345' ? 'Admin Officer' : `Citizen ${uid.slice(-5)}`,
            role: uid === 'mock-admin-uid-12345' ? 'ADMIN' : 'CITIZEN',
          },
        });
      }

      req.user = {
        id: dbUser.id,
        email: dbUser.email,
        fullName: dbUser.fullName,
        role: dbUser.role,
      };
      next();
      return;
    } catch (err) {
      console.error('Mock Auth Error:', err);
      res.status(500).json({ error: 'Internal server error in mock auth path' });
      return;
    }
  }

  // Production Verification
  if (!auth) {
    res.status(500).json({ error: 'Authentication service not configured' });
    return;
  }

  try {
    const decodedToken = await auth.verifyIdToken(token);
    const uid = decodedToken.uid;

    let dbUser = await prisma.user.findUnique({
      where: { id: uid },
    });

    if (!dbUser) {
      dbUser = await prisma.user.create({
        data: {
          id: uid,
          email: decodedToken.email || '',
          fullName: decodedToken.name || 'Citizen User',
          avatarUrl: decodedToken.picture || null,
          role: 'CITIZEN',
        },
      });
    }

    req.user = {
      id: dbUser.id,
      email: dbUser.email,
      fullName: dbUser.fullName,
      role: dbUser.role,
    };
    next();
  } catch (error) {
    console.error('Firebase token verification error:', error);
    res.status(401).json({ error: 'Unauthorized: Invalid Firebase token' });
  }
}
