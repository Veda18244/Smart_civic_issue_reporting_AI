import { Router } from 'express';
import {
  createReport,
  getReports,
  getReportById,
  voteReport,
  addComment,
  analyzeReport
} from '../controllers/reportController';
import { requireAuth } from '../middlewares/authMiddleware';

const router = Router();

// Read reports can be public
router.get('/', getReports);
router.get('/:id', getReportById);

// Creation, voting and comments require auth context
router.post('/analyze', requireAuth, analyzeReport);
router.post('/', requireAuth, createReport);
router.post('/:id/vote', requireAuth, voteReport);
router.post('/:id/comments', requireAuth, addComment);

export default router;
