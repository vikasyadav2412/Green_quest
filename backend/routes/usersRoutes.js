import { Router } from 'express';
import {
  listStudents,
  updateStudent,
  deleteStudent,
} from '../controllers/usersController.js';

import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

// =========================
// 📌 STUDENT ROUTES (ADMIN ONLY)
// =========================

// Get all students
router.get('/students', authenticateToken, requireRole('admin'), listStudents);

// Update student
router.patch('/students/:id', authenticateToken, requireRole('admin'), updateStudent);

// Delete student
router.delete('/students/:id', authenticateToken, requireRole('admin'), deleteStudent);

export default router;