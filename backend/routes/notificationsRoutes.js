import { Router } from 'express';
import {
  listNotifications,
  markRead,
  markAllRead,
} from '../controllers/notificationsController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/', authenticateToken, listNotifications);
router.post('/:id/read', authenticateToken, markRead);
router.post('/read-all', authenticateToken, markAllRead);

export default router;
