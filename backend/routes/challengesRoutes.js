import { Router } from 'express';
import { listDaily, completeDaily } from '../controllers/challengesController.js';
import { authenticateToken, optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/daily', optionalAuth, listDaily);
router.post('/daily/:id/complete', authenticateToken, completeDaily);

export default router;
