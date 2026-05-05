import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { simpleRateLimit } from '../middleware/simpleRateLimit.js';
import { completeGame } from '../controllers/gameCompletionController.js';

const router = Router();

router.post('/complete', authenticateToken, simpleRateLimit({ windowMs: 60_000, max: 25 }), completeGame);

export default router;
