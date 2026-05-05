import { Router } from 'express';
import pool from '../config/database.js';
import { authenticateToken } from '../middleware/auth.js';

const router = Router();

function safeJson(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

async function getLessonWithProgress(lessonId, userId) {
  const [rows] = await pool.query(
    `SELECT
       l.id, l.course_id, l.title, l.type, l.duration, l.video_url, l.description, l.body_content,
       l.questions, l.sort_order, l.xp_reward,
       lp.theory_viewed_at, lp.video_watched_at, lp.mcq_passed_at, lp.mcq_score, lp.completed_at AS lp_completed_at,
       lc.completed_at AS lc_completed_at
     FROM lessons l
     LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
     LEFT JOIN lesson_completions lc ON lc.lesson_id = l.id AND lc.user_id = ?
     WHERE l.id = ?`,
    [userId, userId, lessonId]
  );

  if (!rows.length) return null;
  const row = rows[0];
  const mcqQuestions = safeJson(row.questions, []);
  const theoryViewed = Boolean(row.theory_viewed_at);
  const videoWatched = Boolean(row.video_watched_at);
  const mcqPassed = Boolean(row.mcq_passed_at);
  const completed = Boolean(row.lp_completed_at || row.lc_completed_at);

  return {
    id: row.id,
    course_id: row.course_id,
    chapterId: row.course_id,
    title: row.title,
    type: row.type,
    duration: row.duration,
    difficulty: 'Medium',
    description: row.description || '',
    theoryContent: row.body_content || row.description || '',
    videoUrl: row.video_url || null,
    mcqQuestions,
    xpReward: Number(row.xp_reward) || 0,
    unlocked: true,
    hasGame: true,
    gameUnlocked: completed,
    completed,
    completedAt: row.lp_completed_at || row.lc_completed_at || null,
    lessonStatus: {
      theoryViewed,
      videoWatched,
      mcqPassed,
      mcqScore: row.mcq_score ?? null,
      completionReady: theoryViewed && videoWatched && mcqPassed,
    },
  };
}

async function upsertLessonProgress(userId, lessonId, updates = {}) {
  await pool.query(
    `INSERT INTO lesson_progress
       (user_id, lesson_id, theory_viewed_at, video_watched_at, mcq_passed_at, mcq_score, completed_at)
     VALUES (?, ?, NULL, NULL, NULL, NULL, NULL)
     ON DUPLICATE KEY UPDATE updated_at = CURRENT_TIMESTAMP`,
    [userId, lessonId]
  );

  const sets = [];
  const values = [];

  if (updates.markTheoryViewed) {
    sets.push('theory_viewed_at = COALESCE(theory_viewed_at, CURRENT_TIMESTAMP)');
  }
  if (updates.markVideoWatched) {
    sets.push('video_watched_at = COALESCE(video_watched_at, CURRENT_TIMESTAMP)');
  }
  if (updates.markMcqPassed) {
    sets.push('mcq_passed_at = COALESCE(mcq_passed_at, CURRENT_TIMESTAMP)');
  }
  if (updates.mcqScore !== undefined) {
    sets.push('mcq_score = ?');
    values.push(updates.mcqScore);
  }

  if (!sets.length) return;
  values.push(userId, lessonId);

  await pool.query(
    `UPDATE lesson_progress
     SET ${sets.join(', ')}, updated_at = CURRENT_TIMESTAMP
     WHERE user_id = ? AND lesson_id = ?`,
    values
  );
}

router.get('/', authenticateToken, async (req, res) => {
  try {
    const courseId = Number(req.query.courseId || req.query.chapterId || 0);

    const query = courseId
      ? {
          sql: `SELECT l.id, l.course_id, c.title AS course_title, l.title, l.type, l.duration, l.video_url,
                       l.description, l.body_content, l.questions, l.sort_order, l.xp_reward
                FROM lessons l
                LEFT JOIN courses c ON c.id = l.course_id
                WHERE l.course_id = ?
                ORDER BY l.sort_order ASC, l.id ASC`,
          values: [courseId],
        }
      : {
          sql: `SELECT l.id, l.course_id, c.title AS course_title, l.title, l.type, l.duration, l.video_url,
                       l.description, l.body_content, l.questions, l.sort_order, l.xp_reward
                FROM lessons l
                LEFT JOIN courses c ON c.id = l.course_id
                ORDER BY c.sort_order ASC, l.sort_order ASC, l.id ASC`,
          values: [],
        };

    const [rows] = await pool.query(query.sql, query.values);

    return res.json({
      success: true,
      lessons: rows.map((row) => ({
        id: row.id,
        course_id: row.course_id,
        courseTitle: row.course_title || null,
        chapterId: row.course_id,
        title: row.title,
        type: row.type,
        duration: row.duration,
        description: row.description || '',
        theoryContent: row.body_content || row.description || '',
        video_url: row.video_url || null,
        videoUrl: row.video_url || null,
        mcqQuestions: safeJson(row.questions, []),
        xpReward: Number(row.xp_reward) || 0,
      })),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load lessons' });
  }
});

router.get('/:id', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const lesson = await getLessonWithProgress(id, req.user.id);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }
    return res.json({ success: true, lesson });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load lesson' });
  }
});

router.post('/:id/theory-viewed', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const lesson = await getLessonWithProgress(id, req.user.id);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }

    await upsertLessonProgress(req.user.id, id, { markTheoryViewed: true });
    const updated = await getLessonWithProgress(id, req.user.id);
    return res.json({ success: true, lesson: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to update lesson progress' });
  }
});

router.post('/:id/video-watched', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const lesson = await getLessonWithProgress(id, req.user.id);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }

    await upsertLessonProgress(req.user.id, id, { markVideoWatched: true });
    const updated = await getLessonWithProgress(id, req.user.id);
    return res.json({ success: true, lesson: updated });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to update lesson progress' });
  }
});

router.get('/:id/game', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const lesson = await getLessonWithProgress(id, req.user.id);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }

    return res.json({
      success: true,
      game: {
        type: 'quiz',
        payload: {
          questions: lesson.mcqQuestions.map((q) => ({
            id: q.id,
            question: q.question,
            options: q.options || [],
          })),
        },
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load lesson game' });
  }
});

router.post('/:id/game/submit', authenticateToken, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { answers } = req.body || {};
    const lesson = await getLessonWithProgress(id, req.user.id);
    if (!lesson) {
      return res.status(404).json({ success: false, message: 'Lesson not found' });
    }

    const questions = lesson.mcqQuestions || [];
    if (!Array.isArray(answers) || answers.length !== questions.length) {
      return res.status(400).json({ success: false, message: 'Invalid answers payload' });
    }

    let correctCount = 0;
    questions.forEach((q, index) => {
      const answer = Number(answers[index]);
      const expected = Number(q.correctAnswer ?? q.correct);
      if (answer === expected) correctCount += 1;
    });

    const maxScore = questions.length;
    const percentage = maxScore > 0 ? Math.round((correctCount / maxScore) * 100) : 0;
    const passed = percentage >= 70;

    await pool.query(
      'INSERT INTO quiz_scores (user_id, quiz_id, score, total_questions) VALUES (?, ?, ?, ?)',
      [req.user.id, id, correctCount, maxScore]
    );

    await upsertLessonProgress(req.user.id, id, {
      markMcqPassed: passed,
      mcqScore: percentage,
    });

    return res.json({
      success: true,
      score: correctCount,
      maxScore,
      percentage,
      passed,
      xpGained: 0,
      feedback: passed
        ? 'Great work. MCQ requirement is completed for this lesson.'
        : 'You need at least 70% to pass the MCQ requirement.',
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to submit lesson game' });
  }
});

export default router;
