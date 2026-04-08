import { Router } from 'express';
import { listAchievements, myAchievements } from '../controllers/achievementsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', listAchievements);
router.get('/me', authenticateToken, myAchievements);

export default router;
