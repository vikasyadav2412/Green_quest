import { Router } from 'express';
import { listSchools, createSchool } from '../controllers/schoolsController.js';
import { authenticateToken, requireRole } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, listSchools);
router.post('/', authenticateToken, requireRole('admin'), createSchool);

export default router;
