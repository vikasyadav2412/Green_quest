import { Router } from 'express';
import { authenticateToken } from '../middleware/auth.js';
import { simpleRateLimit } from '../middleware/simpleRateLimit.js';
import { submitScore } from '../controllers/scoreController.js';

const router = Router();

router.post('/', authenticateToken, simpleRateLimit({ windowMs: 60_000, max: 25 }), submitScore);

export default router;
