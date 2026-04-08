import { Router } from 'express';
import { body } from 'express-validator';
import { authenticateToken, requireRole } from '../middleware/auth.js';
import {
  getAdminStudentLearning,
  updateAdminStudentLearning,
} from '../controllers/adminLearningController.js';

const router = Router();

// Admin fetch of a student's lesson/game progress
router.get('/progress/:id', authenticateToken, requireRole('admin'), getAdminStudentLearning);

// Admin update of a student's lesson/game progress
router.put(
  '/progress/:id',
  authenticateToken,
  requireRole('admin'),
  [
    body('lesson_progress').optional().isArray(),
    body('game_scores').optional().isArray(),
  ],
  updateAdminStudentLearning
);

export default router;

