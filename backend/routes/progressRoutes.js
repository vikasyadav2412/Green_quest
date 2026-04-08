import { Router } from 'express';
import { getMyProgress, updateProgress } from '../controllers/progressController.js';
import { authenticateToken } from '../middleware/auth.js';
import pool from '../config/database.js';

const router = Router();

router.get('/', authenticateToken, getMyProgress);
router.post('/update', authenticateToken, updateProgress);
router.post('/lesson/:lessonId/complete', authenticateToken, async (req, res) => {
  try {
    const lessonId = Number(req.params.lessonId);
    const userId = req.user.id;

    // Get course_id for the lesson
    const [lessonRows] = await pool.query('SELECT course_id FROM lessons WHERE id = ?', [lessonId]);
    if (!lessonRows.length) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    const courseId = lessonRows[0].course_id;

    // Check if already completed
    const [existing] = await pool.query(
      'SELECT id FROM lesson_completions WHERE user_id = ? AND course_id = ? AND lesson_id = ?',
      [userId, courseId, lessonId]
    );
    if (existing.length) {
      return res.json({ success: true, message: 'Already completed' });
    }

    // Insert completion
    await pool.query(
      'INSERT INTO lesson_completions (user_id, course_id, lesson_id) VALUES (?, ?, ?)',
      [userId, courseId, lessonId]
    );

    // Award XP
    const xp = 10; // or get from lesson
    await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [xp, userId]);

    return res.json({ success: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to complete lesson' });
  }
});

export default router;
