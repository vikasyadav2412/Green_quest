import { Router } from 'express';
import { body } from 'express-validator';
import {
  listGames,
  createGame,
  updateGame,
  deleteGame,
  getGameBySlug,
} from '../controllers/gamesController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, listGames);
router.get('/by-slug/:slug', authenticateToken, getGameBySlug);

router.post(
  '/',
  authenticateToken,
  requireRole('admin'),
  [
    body('title').trim().notEmpty(),
    body('description').optional(),
    body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard']),
    body('points').optional().isInt(),
  ],
  createGame
);

router.put(
  '/:id',
  authenticateToken,
  requireRole('admin'),
  [body('title').optional(), body('difficulty').optional().isIn(['Easy', 'Medium', 'Hard'])],
  updateGame
);

router.delete('/:id', authenticateToken, requireRole('admin'), deleteGame);

export default router;
