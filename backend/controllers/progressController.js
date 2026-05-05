import pool from '../config/database.js';
import { ensureLeaderboardRow, logUserAction } from '../utils/helpers.js';
import { touchUserDailyStreak } from '../utils/streak.js';

async function checkAndAwardAchievements(userId, totalXp, io) {
  const [achievements] = await pool.query(
    'SELECT id, code, name, xp_threshold FROM achievements WHERE xp_threshold <= ?',
    [totalXp]
  );
  const [earned] = await pool.query(
    'SELECT achievement_id FROM user_achievements WHERE user_id = ?',
    [userId]
  );
  const earnedSet = new Set(earned.map((e) => e.achievement_id));

  for (const a of achievements) {
    if (earnedSet.has(a.id)) continue;
    await pool.query('INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)', [
      userId,
      a.id,
    ]);
    await pool.query('INSERT INTO notifications (user_id, title, body) VALUES (?, ?, ?)', [
      userId,
      'Achievement unlocked',
      `You earned: ${a.name}`,
    ]);
    if (io) {
      io.to(`user:${userId}`).emit('notification', {
        title: 'Achievement unlocked',
        body: `You earned: ${a.name}`,
        code: a.code,
      });
    }
  }
}

export const getMyProgress = async (req, res) => {
  try {
    if (req.user.role !== 'student') {
      return res.json({
        success: true,
        progress: {
          totalXP: 0,
          badges: [],
          unitsCompleted: 0,
          gamesPlayed: 0,
          currentStreak: 0,
          longestStreak: 0,
          lastActiveDate: null,
          chapterProgress: {},
          gameProgress: {},
          lessonProgress: {},
          quizScores: {},
        },
      });
    }

    const userId = req.user.id;

    const [[userRow]] = await pool.query(
      `SELECT
         total_xp,
         longest_streak,
         last_active_date,
         CASE
           WHEN last_active_date IS NULL THEN 0
           WHEN DATEDIFF(CURDATE(), last_active_date) > 1 THEN 0
           ELSE COALESCE(current_streak, 0)
         END AS effective_current_streak
       FROM users
       WHERE id = ?`,
      [userId]
    );

    const [gameRows] = await pool.query(
      `SELECT g.slug, p.score, p.current_level, p.plays, p.status
       FROM progress p
       JOIN games g ON g.id = p.game_id
       WHERE p.user_id = ?`,
      [userId]
    );

    const gameProgress = {};
    for (const r of gameRows) {
      gameProgress[r.slug] = {
        bestScore: Number(r.score) || 0,
        currentLevel: Number(r.current_level) || 1,
        plays: Number(r.plays) || 0,
        status: r.status,
      };
    }

    const [lpRows] = await pool.query(
      `SELECT lesson_id, theory_viewed_at, video_watched_at, mcq_passed_at, mcq_score, completed_at
       FROM lesson_progress
       WHERE user_id = ?`,
      [userId]
    );

    const [legacyCompletionRows] = await pool.query(
      'SELECT lesson_id, course_id, completed_at FROM lesson_completions WHERE user_id = ?',
      [userId]
    );
    const legacySet = new Set(legacyCompletionRows.map((r) => Number(r.lesson_id)));

    const lessonProgress = {};
    for (const r of lpRows) {
      lessonProgress[String(r.lesson_id)] = {
        theoryViewed: Boolean(r.theory_viewed_at),
        videoWatched: Boolean(r.video_watched_at),
        mcqPassed: Boolean(r.mcq_passed_at),
        mcqScore: r.mcq_score ?? null,
        completed: Boolean(r.completed_at) || legacySet.has(Number(r.lesson_id)),
        completedAt: r.completed_at || null,
      };
    }
    for (const r of legacyCompletionRows) {
      const key = String(r.lesson_id);
      if (!lessonProgress[key]) {
        lessonProgress[key] = {
          theoryViewed: false,
          videoWatched: false,
          mcqPassed: false,
          mcqScore: null,
          completed: true,
          completedAt: r.completed_at || null,
        };
      }
      lessonProgress[`${r.course_id}-${r.lesson_id}`] = true;
    }

    const [quizRows] = await pool.query(
      `SELECT quiz_id, score, total_questions, created_at
       FROM quiz_scores
       WHERE user_id = ?
       ORDER BY id DESC
       LIMIT 50`,
      [userId]
    );
    const quizScores = {};
    for (const r of quizRows) {
      const totalQuestions = Number(r.total_questions) || 0;
      const score = Number(r.score) || 0;
      quizScores[String(r.quiz_id)] = {
        score,
        totalQuestions,
        percentage: totalQuestions > 0 ? Math.round((score / totalQuestions) * 100) : 0,
        date: r.created_at,
      };
    }

    const [badgeRows] = await pool.query(
      `SELECT a.code
       FROM user_achievements ua
       JOIN achievements a ON a.id = ua.achievement_id
       WHERE ua.user_id = ?`,
      [userId]
    );
    const badges = badgeRows.map((b) => b.code);

    const [chapterRows] = await pool.query(
      `SELECT
         c.id,
         COUNT(l.id) AS total_lessons,
         SUM(CASE WHEN lc.id IS NOT NULL THEN 1 ELSE 0 END) AS completed_lessons
       FROM courses c
       LEFT JOIN lessons l ON l.course_id = c.id
       LEFT JOIN lesson_completions lc ON lc.lesson_id = l.id AND lc.user_id = ?
       GROUP BY c.id`,
      [userId]
    );

    const chapterProgress = {};
    let unitsCompleted = 0;
    for (const row of chapterRows) {
      const total = Number(row.total_lessons) || 0;
      const completed = Number(row.completed_lessons) || 0;
      const done = total > 0 && completed >= total;
      chapterProgress[String(row.id)] = done;
      if (done) unitsCompleted += 1;
    }

    const gamesPlayed = Object.values(gameProgress).filter((g) => (g.plays || 0) > 0).length;

    return res.json({
      success: true,
      progress: {
        totalXP: Number(userRow?.total_xp) || 0,
        badges,
        unitsCompleted,
        gamesPlayed,
        currentStreak: Number(userRow?.effective_current_streak) || 0,
        longestStreak: Number(userRow?.longest_streak) || 0,
        lastActiveDate: userRow?.last_active_date || null,
        chapterProgress,
        gameProgress,
        lessonProgress,
        quizScores,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load progress' });
  }
};

export const updateProgress = async (req, res) => {
  const io = req.app.get('io');
  try {
    const userId = req.user.id;
    const { type, payload = {} } = req.body || {};

    if (!type) {
      return res.status(400).json({ success: false, message: 'type required' });
    }

    await logUserAction(userId, `progress:${type}`, payload);

    if (type === 'streak') {
      const streak = await touchUserDailyStreak(userId);
      if (io) io.emit('leaderboard:refresh', { reason: 'streak' });
      return res.json({ success: true, ...streak });
    }

    if (type === 'game_play') {
      const { gameSlug, score = 0, level = 1, completed = false } = payload;
      const [grows] = await pool.query('SELECT id FROM games WHERE slug = ?', [gameSlug]);
      if (!grows.length) {
        return res.status(404).json({ success: false, message: 'Game not found' });
      }

      const gameId = grows[0].id;
      const [existingRows] = await pool.query(
        'SELECT score, plays, current_level FROM progress WHERE user_id = ? AND game_id = ?',
        [userId, gameId]
      );
      const prev = existingRows[0] || {};
      const newScore = Math.max(Number(prev.score) || 0, Number(score) || 0);
      const plays = (Number(prev.plays) || 0) + 1;
      const currentLevel = Math.max(Number(level) || 1, Number(prev.current_level) || 1);

      await pool.query(
        `INSERT INTO progress (user_id, game_id, status, score, current_level, plays)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
           status = VALUES(status),
           score = VALUES(score),
           current_level = VALUES(current_level),
           plays = VALUES(plays)`,
        [userId, gameId, completed ? 'completed' : 'in_progress', newScore, currentLevel, plays]
      );

      const xpGain = Math.min(50, Math.max(0, Math.floor(newScore / 100)));
      if (xpGain > 0) {
        await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [xpGain, userId]);
      }

      const [[total]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, Number(total?.total_xp) || 0);
      await checkAndAwardAchievements(userId, Number(total?.total_xp) || 0, io);

      if (io) {
        io.emit('progress:updated', { userId, gameSlug, score: newScore, level: currentLevel });
        io.emit('leaderboard:refresh', { reason: 'game_play' });
      }

      return res.json({
        success: true,
        gameProgress: { bestScore: newScore, currentLevel, plays },
      });
    }

    if (type === 'quiz_submit') {
      const { quizId, score, totalQuestions, xp = 10 } = payload;
      await pool.query(
        'INSERT INTO quiz_scores (user_id, quiz_id, score, total_questions) VALUES (?, ?, ?, ?)',
        [userId, quizId, score, totalQuestions]
      );
      await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [Number(xp) || 0, userId]);

      const [[total]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, Number(total?.total_xp) || 0);
      await checkAndAwardAchievements(userId, Number(total?.total_xp) || 0, io);

      if (io) io.emit('leaderboard:refresh', { reason: 'quiz_submit' });
      return res.json({ success: true });
    }

    if (type === 'chapter_complete') {
      const xpReward = Number(payload.xpReward ?? 100) || 0;
      await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [xpReward, userId]);

      const [[total]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, Number(total?.total_xp) || 0);
      await checkAndAwardAchievements(userId, Number(total?.total_xp) || 0, io);

      if (io) io.emit('leaderboard:refresh', { reason: 'chapter_complete' });
      return res.json({ success: true });
    }

    if (type === 'xp_bonus') {
      const amount = Math.min(Number(payload.amount) || 0, 5000);
      if (amount <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid amount' });
      }

      await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [amount, userId]);
      const [[total]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, Number(total?.total_xp) || 0);
      await checkAndAwardAchievements(userId, Number(total?.total_xp) || 0, io);

      if (io) io.emit('leaderboard:refresh', { reason: 'xp_bonus' });
      return res.json({ success: true, totalXP: Number(total?.total_xp) || 0 });
    }

    if (type === 'lesson_complete') {
      return res.status(400).json({
        success: false,
        message: 'Use POST /api/complete-lesson after theory, video, and MCQ requirements are met.',
      });
    }

    return res.status(400).json({ success: false, message: 'Unknown progress type' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Update failed' });
  }
};
