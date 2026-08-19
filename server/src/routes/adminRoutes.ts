import { Router } from 'express';
import { updateReportStatus, updateReportPriority } from '../controllers/adminController';
import { requireAuth } from '../middlewares/authMiddleware';

const router = Router();

// Admins status operations
router.patch('/reports/:id/status', requireAuth, updateReportStatus);
router.patch('/reports/:id/priority', requireAuth, updateReportPriority);

export default router;
