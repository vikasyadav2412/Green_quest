import { Router } from 'express';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

router.get('/progress', authenticateToken, async (req, res) => {
  try {
    const studentId = req.user.id;

    const [courses] = await pool.query(
      'SELECT id, title, description, sort_order FROM courses ORDER BY sort_order ASC, id ASC'
    );

    const overall = { completedLessons: 0, totalLessons: 0 };
    const byCourse = [];

    for (const c of courses) {
      const [lessons] = await pool.query(
        `SELECT id, title, type, duration, video_url, description, body_content, questions, sort_order, xp_reward
         FROM lessons WHERE course_id = ? ORDER BY sort_order ASC, id ASC`,
        [c.id]
      );

      const total = lessons.length;
      overall.totalLessons += total;
      if (total === 0) continue;

      const lessonIds = lessons.map((l) => l.id);

      const [progressRows] = await pool.query(
        `SELECT lesson_id, completed_at
         FROM lesson_completions
         WHERE user_id = ? AND lesson_id IN (?)`,
        [studentId, lessonIds]
      );

      const completionMap = {};
      const completedIdsSet = new Set();
      progressRows.forEach((r) => {
        completionMap[r.lesson_id] = { completed: true, completedAt: r.completed_at || null };
        completedIdsSet.add(r.lesson_id);
      });

      const completed = completedIdsSet.size;
      overall.completedLessons += completed;

      byCourse.push({
        id: c.id,
        courseId: c.id,
        title: c.title,
        description: c.description,
        totalLessons: total,
        completedLessons: completed,
        progress: total > 0 ? Math.round((completed / total) * 100) : 0,
        percent: total > 0 ? Math.round((completed / total) * 100) : 0,
      });
    }

    return res.json({
      success: true,
      byCourse,
      overall,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load learning progress' });
  }
});

export default router;
