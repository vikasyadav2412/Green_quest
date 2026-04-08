import { Router } from 'express';
import { body } from 'express-validator';
import { register, login, me } from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.post(
  '/register',
  [
    body('name').trim().notEmpty().withMessage('Name required'),
    body('email').trim().notEmpty().isEmail().withMessage('Valid email required'),
    body('password').isLength({ min: 6 }).withMessage('Password min 6 chars'),
    // We accept either { college_name, grade } (new) or { school, class_name } (legacy).
    // Exact "required" validation is done in controller to support both formats.
    body('college_name').optional().trim().notEmpty().withMessage('college_name cannot be empty'),
    body('grade').optional().trim().notEmpty().withMessage('grade cannot be empty'),
    body('school').optional().trim().notEmpty().withMessage('school cannot be empty'),
    body('class_name').optional().trim().notEmpty().withMessage('class_name cannot be empty'),
  ],
  register
);

router.post(
  '/login',
  [
    body('email').trim().notEmpty().isEmail().withMessage('Valid email required'),
    body('password').notEmpty().withMessage('Password required'),
  ],
  login
);

router.get('/me', authenticateToken, me);

export default router;
