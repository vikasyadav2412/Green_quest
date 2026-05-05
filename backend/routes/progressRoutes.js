import { Router } from 'express';
import { getMyProgress, updateProgress } from '../controllers/progressController.js';
import { authenticateToken } from '../middleware/auth.js';
import { completeLessonWithRequirements } from '../services/lessonCompletionService.js';

const router = Router();

router.get('/', authenticateToken, getMyProgress);
router.post('/update', authenticateToken, updateProgress);

router.post('/complete-lesson', authenticateToken, async (req, res) => {
  try {
    const lessonId = Number(req.body?.lessonId);
    if (!lessonId) {
      return res.status(400).json({ success: false, message: 'lessonId is required' });
    }

    const result = await completeLessonWithRequirements(req.user.id, lessonId);

    if (result.status === 200) {
      const io = req.app.get('io');
      if (io) {
        io.to(`user:${req.user.id}`).emit('learning:progress', { lessonId });
        io.emit('leaderboard:refresh', { reason: 'lesson_complete' });
      }
    }

    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to complete lesson' });
  }
});

// Backward-compatible path used by existing frontend code.
router.post('/lesson/:lessonId/complete', authenticateToken, async (req, res) => {
  try {
    const lessonId = Number(req.params.lessonId);
    const result = await completeLessonWithRequirements(req.user.id, lessonId);

    if (result.status === 200) {
      const io = req.app.get('io');
      if (io) {
        io.to(`user:${req.user.id}`).emit('learning:progress', { lessonId });
        io.emit('leaderboard:refresh', { reason: 'lesson_complete' });
      }
    }

    return res.status(result.status).json(result.body);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to complete lesson' });
  }
});

export default router;
