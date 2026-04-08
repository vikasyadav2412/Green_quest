import { Router } from 'express';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

// Get lesson by ID
router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      'SELECT id, course_id, title, type, duration, video_url, description, body_content, questions, sort_order, xp_reward FROM lessons WHERE id = ?',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    return res.json({ success: true, lesson: rows[0] });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load lesson' });
  }
});

// Get lesson game (if applicable)
router.get('/:id/game', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      'SELECT id, course_id, title, type, questions FROM lessons WHERE id = ? AND type = "quiz"',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Lesson game not found' });
    }
    const lesson = rows[0];
    return res.json({ success: true, game: { id: lesson.id, title: lesson.title, questions: JSON.parse(lesson.questions || '[]') } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load lesson game' });
  }
});

// Submit lesson game
router.post('/:id/game/submit', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { answers } = req.body;
    const userId = req.user.id;

    // Get the lesson
    const [lessonRows] = await pool.query('SELECT questions, xp_reward FROM lessons WHERE id = ?', [id]);
    if (!lessonRows.length) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }

    const questions = JSON.parse(lessonRows[0].questions || '[]');
    let correct = 0;
    const results = questions.map((q, idx) => {
      const userAnswer = answers[idx];
      const isCorrect = userAnswer === q.correctAnswer;
      if (isCorrect) correct++;
      return { question: q.question, correct: isCorrect, userAnswer, correctAnswer: q.correctAnswer };
    });

    const score = Math.round((correct / questions.length) * 100);
    const xpEarned = score >= 70 ? lessonRows[0].xp_reward : 0; // Pass threshold

    // Record the quiz score
    await pool.query(
      'INSERT INTO quiz_scores (user_id, quiz_id, score, total_questions) VALUES (?, ?, ?, ?)',
      [userId, id, score, questions.length]
    );

    // If passed, complete the lesson
    if (score >= 70) {
      await pool.query(
        'INSERT INTO lesson_completions (user_id, course_id, lesson_id) VALUES (?, (SELECT course_id FROM lessons WHERE id = ?), ?) ON DUPLICATE KEY UPDATE completed_at = CURRENT_TIMESTAMP',
        [userId, id, id]
      );
    }

    return res.json({ success: true, score, xpEarned, results });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to submit lesson game' });
  }
});

export default router;