import { Router } from 'express';
import { getGlobalLeaderboard, getUserLeaderboardRank } from '../controllers/leaderboardController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, getGlobalLeaderboard);
router.get('/global', authenticateToken, getGlobalLeaderboard);
router.get('/user/:id', authenticateToken, getUserLeaderboardRank);

export default router;
