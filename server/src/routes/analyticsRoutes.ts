import { Router } from 'express';
import { getGeneralAnalytics, getWardAccountabilityStats } from '../controllers/analyticsController';

const router = Router();

// Dashboard summaries and public ward accountability metrics
router.get('/summary', getGeneralAnalytics);
router.get('/wards', getWardAccountabilityStats);

export default router;
