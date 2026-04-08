import { Router } from 'express';
import { listStudents, updateStudent, deleteStudent } from '../controllers/usersController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

// Full admin student control
router.get('/students', authenticateToken, requireRole('admin'), listStudents);
router.put('/student/:id', authenticateToken, requireRole('admin'), updateStudent);
router.delete('/student/:id', authenticateToken, requireRole('admin'), deleteStudent);

export default router;

