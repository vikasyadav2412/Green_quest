import { Router } from 'express';
import { aiTutorReply, listMessages } from '../controllers/chatController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/messages', authenticateToken, listMessages);
router.post('/', authenticateToken, aiTutorReply);
router.post('/ai', authenticateToken, aiTutorReply);

export default router;
