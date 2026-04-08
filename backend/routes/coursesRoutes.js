import { Router } from 'express';
import { body } from 'express-validator';
import { listCourses, getCourseById, getLessonsByCourse, createCourse } from '../controllers/coursesController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', listCourses);
router.get('/:id', getCourseById);
router.get('/:id/lessons', authenticateToken, getLessonsByCourse);

router.post(
  '/',
  authenticateToken,
  requireRole('admin'),
  [
    body('title').trim().notEmpty(),
    body('content').notEmpty().withMessage('content JSON required'),
  ],
  createCourse
);

export default router;