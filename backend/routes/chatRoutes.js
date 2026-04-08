import { Router } from 'express';
import { aiTutorReply, listMessages } from '../controllers/chatController.js';
import { optionalAuth } from '../middleware/auth.js';

const router = Router();

router.get('/messages', listMessages);
router.post('/ai', optionalAuth, aiTutorReply);

export default router;
