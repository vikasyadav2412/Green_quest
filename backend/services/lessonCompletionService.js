import pool from '../config/database.js';
import { ensureLeaderboardRow } from '../utils/helpers.js';
import { touchUserDailyStreak } from '../utils/streak.js';

export async function completeLessonWithRequirements(userId, lessonId) {
  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [lessonRows] = await conn.query(
      'SELECT id, course_id, xp_reward FROM lessons WHERE id = ?',
      [lessonId]
    );
    if (!lessonRows.length) {
      await conn.rollback();
      return { status: 404, body: { success: false, message: 'Lesson not found' } };
    }
    const lesson = lessonRows[0];

    const [progressRows] = await conn.query(
      `SELECT
         theory_viewed_at, video_watched_at, mcq_passed_at, completed_at
       FROM lesson_progress
       WHERE user_id = ? AND lesson_id = ?`,
      [userId, lessonId]
    );

    if (!progressRows.length) {
      await conn.rollback();
      return {
        status: 400,
        body: {
          success: false,
          message: 'Lesson cannot be completed yet. Complete theory, video, and MCQ first.',
          requirements: {
            theoryViewed: false,
            videoWatched: false,
            mcqPassed: false,
          },
        },
      };
    }

    const p = progressRows[0];
    const requirements = {
      theoryViewed: Boolean(p.theory_viewed_at),
      videoWatched: Boolean(p.video_watched_at),
      mcqPassed: Boolean(p.mcq_passed_at),
    };
    const ready = requirements.theoryViewed && requirements.videoWatched && requirements.mcqPassed;

    if (!ready) {
      await conn.rollback();
      return {
        status: 400,
        body: {
          success: false,
          message: 'Lesson cannot be completed yet. Complete theory, video, and MCQ first.',
          requirements,
        },
      };
    }

    const [existingCompletion] = await conn.query(
      'SELECT id FROM lesson_completions WHERE user_id = ? AND lesson_id = ? LIMIT 1',
      [userId, lessonId]
    );
    const alreadyCompleted = Boolean(p.completed_at) || existingCompletion.length > 0;

    let xpGained = 0;
    let streak = null;

    if (!alreadyCompleted) {
      await conn.query(
        `UPDATE lesson_progress
         SET completed_at = COALESCE(completed_at, CURRENT_TIMESTAMP), updated_at = CURRENT_TIMESTAMP
         WHERE user_id = ? AND lesson_id = ?`,
        [userId, lessonId]
      );

      await conn.query(
        'INSERT IGNORE INTO lesson_completions (user_id, course_id, lesson_id) VALUES (?, ?, ?)',
        [userId, lesson.course_id, lessonId]
      );

      xpGained = Number(lesson.xp_reward) || 10;
      await conn.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [xpGained, userId]);

      const [[scoreRow]] = await conn.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, Number(scoreRow?.total_xp) || 0, conn);
      streak = await touchUserDailyStreak(userId, conn);
    }

    await conn.commit();
    return {
      status: 200,
      body: {
        success: true,
        lessonId,
        courseId: lesson.course_id,
        completed: true,
        alreadyCompleted,
        xpGained,
        requirements,
        streak,
      },
    };
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
}
