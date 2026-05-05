import pool from '../config/database.js';
import { validationResult } from 'express-validator';
import { completeGameForUser } from '../services/gameCompletionService.js';

async function resolveScoreGameId(req) {
  const numericGameId = Number(req.body?.game_id);
  if (Number.isInteger(numericGameId) && numericGameId > 0) {
    return numericGameId;
  }

  const slug = String(req.body?.gameId || req.body?.game_slug || req.body?.slug || '').trim();
  if (slug) {
    const [rows] = await pool.query('SELECT id FROM games WHERE slug = ? OR id = ? LIMIT 1', [
      slug,
      Number(slug) || 0,
    ]);
    if (rows.length) return Number(rows[0].id);
  }

  const [existing] = await pool.query('SELECT id FROM games ORDER BY id ASC LIMIT 1');
  if (existing.length) return Number(existing[0].id);

  const [created] = await pool.query(
    `INSERT INTO games (slug, title, description, difficulty, points, meta)
     VALUES (?, ?, ?, 'Easy', 25, ?)`,
    [
      'greenquest-runner',
      'GreenQuest Runner',
      'Default game used for score submissions.',
      JSON.stringify({ icon: 'game', category: 'Arcade', xpReward: 25 }),
    ]
  );
  return Number(created.insertId);
}

export const getGlobalLeaderboard = async (req, res) => {
  try {
    const limit = Math.min(Math.max(Number(req.query.limit) || 100, 1), 100);

    const [rows] = await pool.query(
      `SELECT
         u.id AS user_id,
         u.name AS username,
         COALESCE(u.total_xp, 0) AS total_xp,
         COALESCE(
           NULLIF(GREATEST(COALESCE(lb.score, 0), COALESCE(lb.total_score, 0)), 0),
           COALESCE(u.total_xp, 0),
           0
         ) AS total_score,
         GREATEST(
           COALESCE(ds.streak_count, 0),
           CASE
             WHEN u.last_active_date IS NULL THEN 0
             WHEN DATEDIFF(CURDATE(), u.last_active_date) > 1 THEN 0
             ELSE COALESCE(u.current_streak, 0)
           END
         ) AS streak,
         (
           SELECT COUNT(DISTINCT lesson_id)
           FROM (
             SELECT lesson_id FROM lesson_progress
               WHERE user_id = u.id AND completed_at IS NOT NULL
             UNION
             SELECT lesson_id FROM lesson_completions WHERE user_id = u.id
           ) AS completed_lessons_union
         ) AS completed_lessons,
         DENSE_RANK() OVER (
           ORDER BY
             COALESCE(
               NULLIF(GREATEST(COALESCE(lb.score, 0), COALESCE(lb.total_score, 0)), 0),
               COALESCE(u.total_xp, 0),
               0
             ) DESC,
             u.id ASC
         ) AS rank
       FROM users u
       LEFT JOIN leaderboard lb ON lb.user_id = u.id
       LEFT JOIN daily_streaks ds ON ds.user_id = u.id
       WHERE u.role = 'student'
       ORDER BY rank ASC
       LIMIT ?`,
      [limit]
    );

    const leaderboard = rows.map((row) => {
      const score = Number(row.total_score) || 0;
      const streak = Number(row.streak) || 0;
      const completedLessons = Number(row.completed_lessons) || 0;
      const totalXp = Number(row.total_xp) || 0;
      const uid = Number(row.user_id);
      return {
        rank: Number(row.rank),
        id: uid,
        user_id: uid,
        username: row.username,
        name: row.username,
        score,
        points: score,
        total_score: score,
        streak,
        streak_count: streak,
        completed_lessons: completedLessons,
        completedTopics: completedLessons,
        total_xp: totalXp,
      };
    });

    return res.json({ success: true, leaderboard });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load leaderboard' });
  }
};

export const getUserLeaderboardRank = async (req, res) => {
  try {
    const userId = Number(req.params.id);
    if (!userId) {
      return res.status(400).json({ success: false, message: 'Invalid user id' });
    }

    const [rows] = await pool.query(
      `SELECT *
       FROM (
         SELECT
           u.id AS user_id,
           u.name AS username,
           COALESCE(u.total_xp, 0) AS total_xp,
           COALESCE(
             NULLIF(GREATEST(COALESCE(lb.score, 0), COALESCE(lb.total_score, 0)), 0),
             COALESCE(u.total_xp, 0),
             0
           ) AS total_score,
           GREATEST(
             COALESCE(ds.streak_count, 0),
             CASE
               WHEN u.last_active_date IS NULL THEN 0
               WHEN DATEDIFF(CURDATE(), u.last_active_date) > 1 THEN 0
               ELSE COALESCE(u.current_streak, 0)
             END
           ) AS streak,
           (
             SELECT COUNT(DISTINCT lesson_id)
             FROM (
               SELECT lesson_id FROM lesson_progress
                 WHERE user_id = u.id AND completed_at IS NOT NULL
               UNION
               SELECT lesson_id FROM lesson_completions WHERE user_id = u.id
             ) AS completed_lessons_union
           ) AS completed_lessons,
           DENSE_RANK() OVER (
             ORDER BY
               COALESCE(
                 NULLIF(GREATEST(COALESCE(lb.score, 0), COALESCE(lb.total_score, 0)), 0),
                 COALESCE(u.total_xp, 0),
                 0
               ) DESC,
               u.id ASC
           ) AS rank
         FROM users u
         LEFT JOIN leaderboard lb ON lb.user_id = u.id
         LEFT JOIN daily_streaks ds ON ds.user_id = u.id
         WHERE u.role = 'student'
       ) ranked
       WHERE ranked.user_id = ?`,
      [userId]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User not found in leaderboard' });
    }

    const row = rows[0];
    const score = Number(row.total_score) || 0;
    const streak = Number(row.streak) || 0;
    const completedLessons = Number(row.completed_lessons) || 0;
    const totalXp = Number(row.total_xp) || 0;
    return res.json({
      success: true,
      user: {
        rank: Number(row.rank),
        id: Number(row.user_id),
        user_id: Number(row.user_id),
        username: row.username,
        name: row.username,
        score,
        points: score,
        total_score: score,
        streak,
        streak_count: streak,
        completed_lessons: completedLessons,
        completedTopics: completedLessons,
        total_xp: totalXp,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load user rank' });
  }
};

export const saveScore = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const userId = Number(req.user?.id);
    const score = Math.max(0, Math.floor(Number(req.body?.score) || 0));
    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }

    const gameId = await resolveScoreGameId(req);
    const io = req.app.get('io');
    const result = await completeGameForUser(
      { userId, gameId, score, completed: true },
      io
    );

    return res.status(result.status).json({
      ...result.body,
      leaderboard: result.body?.data
        ? {
            id: userId,
            user_id: userId,
            username: req.user.name,
            score: result.body.data.total_score,
            total_score: result.body.data.total_score,
          }
        : undefined,
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to save score' });
  }
};
