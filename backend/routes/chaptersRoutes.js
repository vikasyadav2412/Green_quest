import { Router } from 'express';
import { body } from 'express-validator';
import { listChapters, getChapterById, createChapter } from '../controllers/chaptersController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', listChapters);
router.get('/:id', getChapterById);

router.post(
  '/',
  authenticateToken,
  requireRole('admin'),
  [
    body('title').trim().notEmpty(),
    body('description').optional().isString(),
    body('order').optional().isNumeric(),
    body('xpReward').optional().isNumeric(),
  ],
  createChapter
);

export default router;
