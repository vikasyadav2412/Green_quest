import pool from '../config/database.js';
import { ensureLeaderboardRow, logUserAction } from '../utils/helpers.js';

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
  const newly = [];
  for (const a of achievements) {
    if (!earnedSet.has(a.id)) {
      await pool.query('INSERT INTO user_achievements (user_id, achievement_id) VALUES (?, ?)', [
        userId,
        a.id,
      ]);
      newly.push(a);
      await pool.query(
        'INSERT INTO notifications (user_id, title, body) VALUES (?, ?, ?)',
        [userId, 'Achievement unlocked', `You earned: ${a.name}`]
      );
      if (io) {
        io.to(`user:${userId}`).emit('notification', {
          title: 'Achievement unlocked',
          body: `You earned: ${a.name}`,
          code: a.code,
        });
      }
    }
  }
  return newly;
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
      'SELECT total_xp, current_streak, longest_streak, last_active_date FROM users WHERE id = ?',
      [userId]
    );

    const [gameRows] = await pool.query(
      `SELECT g.slug, p.score, p.current_level, p.plays, p.status
       FROM progress p JOIN games g ON g.id = p.game_id WHERE p.user_id = ?`,
      [userId]
    );

    const gameProgress = {};
    gameRows.forEach((r) => {
      gameProgress[r.slug] = {
        bestScore: r.score,
        currentLevel: r.current_level,
        plays: r.plays,
        status: r.status,
      };
    });

    const [lessonRows] = await pool.query(
      'SELECT chapter_id, lesson_id FROM lesson_completions WHERE user_id = ?',
      [userId]
    );
    const lessonProgress = {};
    lessonRows.forEach((r) => {
      lessonProgress[`${r.chapter_id}-${r.lesson_id}`] = true;
    });

    const [quizRows] = await pool.query(
      'SELECT quiz_id, score, total_questions, created_at FROM quiz_scores WHERE user_id = ? ORDER BY id DESC LIMIT 50',
      [userId]
    );
    const quizScores = {};
    quizRows.forEach((r) => {
      quizScores[r.quiz_id] = {
        score: r.score,
        totalQuestions: r.total_questions,
        percentage: Math.round((r.score / r.total_questions) * 100),
        date: r.created_at,
      };
    });

    const [badgeRows] = await pool.query(
      `SELECT a.code FROM user_achievements ua
       JOIN achievements a ON a.id = ua.achievement_id WHERE ua.user_id = ?`,
      [userId]
    );
    const badges = badgeRows.map((b) => b.code);

    const [chapterList] = await pool.query('SELECT id, content FROM courses');
    const chapterProgress = {};
    let unitsCompleted = 0;
    for (const ch of chapterList) {
      const content = typeof ch.content === 'string' ? JSON.parse(ch.content) : ch.content;
      const lessonsArr = content?.lessons || [];
      const n = lessonsArr.length;
      if (n === 0) continue;
      const [lessons] = await pool.query(
        'SELECT COUNT(*) as c FROM lesson_completions WHERE user_id = ? AND course_id = ?',
        [userId, ch.id]
      );
      if (lessons[0].c >= n) {
        chapterProgress[ch.id] = true;
        unitsCompleted += 1;
      }
    }

    const gamesPlayed = Object.keys(gameProgress).filter(
      (k) => gameProgress[k].plays > 0
    ).length;

    return res.json({
      success: true,
      progress: {
        totalXP: userRow?.total_xp ?? 0,
        badges,
        unitsCompleted,
        gamesPlayed,
        currentStreak: userRow?.current_streak ?? 0,
        longestStreak: userRow?.longest_streak ?? 0,
        lastActiveDate: userRow?.last_active_date,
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
    const { type, payload = {} } = req.body;

    if (!type) {
      return res.status(400).json({ success: false, message: 'type required' });
    }

    await logUserAction(userId, `progress:${type}`, payload);

    if (type === 'streak') {
      const today = new Date().toISOString().slice(0, 10);
      const [urows] = await pool.query(
        'SELECT last_active_date, current_streak, longest_streak FROM users WHERE id = ?',
        [userId]
      );
      const u = urows[0];
      let current = u.current_streak || 0;
      let longest = u.longest_streak || 0;
      const last = u.last_active_date ? u.last_active_date.toISOString?.().slice(0, 10) || String(u.last_active_date).slice(0, 10) : null;

      if (last === today) {
        // no change
      } else {
        const y = new Date();
        y.setDate(y.getDate() - 1);
        const yStr = y.toISOString().slice(0, 10);
        if (!last || last === yStr) {
          current = (current || 0) + 1;
        } else {
          current = 1;
        }
        longest = Math.max(longest, current);
        await pool.query(
          'UPDATE users SET last_active_date = ?, current_streak = ?, longest_streak = ? WHERE id = ?',
          [today, current, longest, userId]
        );
      }

      if (io) io.emit('leaderboard:refresh', { reason: 'streak' });
      return res.json({ success: true, currentStreak: current, longestStreak: longest });
    }

    if (type === 'game_play') {
      const { gameSlug, score, level, completed } = payload;
      const [grows] = await pool.query('SELECT id FROM games WHERE slug = ?', [gameSlug]);
      if (!grows.length) {
        return res.status(404).json({ success: false, message: 'Game not found' });
      }
      const gameId = grows[0].id;
      const [prow] = await pool.query(
        'SELECT score, plays, current_level FROM progress WHERE user_id = ? AND game_id = ?',
        [userId, gameId]
      );
      const prev = prow[0];
      const newScore = Math.max(prev?.score || 0, score || 0);
      const plays = (prev?.plays || 0) + 1;
      const curLevel = level ?? prev?.current_level ?? 1;
      const status = completed ? 'completed' : 'in_progress';

      await pool.query(
        `INSERT INTO progress (user_id, game_id, status, score, current_level, plays)
         VALUES (?, ?, ?, ?, ?, ?)
         ON DUPLICATE KEY UPDATE
         score = VALUES(score),
         current_level = VALUES(current_level),
         plays = VALUES(plays),
         status = VALUES(status)`,
        [userId, gameId, status, newScore, curLevel, plays]
      );

      let xpGain = 0;
      if (completed && payload.xpReward) {
        xpGain = payload.xpReward;
      } else if (score) {
        xpGain = Math.min(50, Math.floor((score || 0) / 100));
      }

      if (xpGain > 0) {
        await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [xpGain, userId]);
        const [[t]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
        await ensureLeaderboardRow(userId, t.total_xp);
        await checkAndAwardAchievements(userId, t.total_xp, io);
      } else {
        const [[t]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
        await ensureLeaderboardRow(userId, t.total_xp);
      }

      if (io) {
        io.emit('progress:updated', { userId, gameSlug, score: newScore, level: curLevel });
        io.emit('leaderboard:refresh', { reason: 'game' });
      }

      return res.json({ success: true, gameProgress: { bestScore: newScore, currentLevel: curLevel, plays } });
    }

    if (type === 'lesson_complete') {
      const { courseId, lessonId, xp = 10 } = payload;
      await pool.query(
        `INSERT IGNORE INTO lesson_completions (user_id, course_id, lesson_id) VALUES (?, ?, ?)`,
        [userId, courseId, lessonId]
      );
      await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [xp, userId]);
      const [[t]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, t.total_xp);
      await checkAndAwardAchievements(userId, t.total_xp, io);
      if (io) {
        io.to(`user:${userId}`).emit('progress:updated', { type: 'lesson', courseId, lessonId });
        io.emit('leaderboard:refresh', { reason: 'lesson' });
      }
      return res.json({ success: true });
    }

    if (type === 'quiz_submit') {
      const { quizId, score, totalQuestions, xp = 10 } = payload;
      await pool.query(
        'INSERT INTO quiz_scores (user_id, quiz_id, score, total_questions) VALUES (?, ?, ?, ?)',
        [userId, quizId, score, totalQuestions]
      );
      await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [xp, userId]);
      const [[t]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, t.total_xp);
      await checkAndAwardAchievements(userId, t.total_xp, io);
      if (io) io.emit('leaderboard:refresh', { reason: 'quiz' });
      return res.json({ success: true });
    }

    if (type === 'chapter_complete') {
      const { chapterId, xpReward = 100 } = payload;
      await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [xpReward, userId]);
      const [[t]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, t.total_xp);
      await checkAndAwardAchievements(userId, t.total_xp, io);
      if (io) io.emit('leaderboard:refresh', { reason: 'chapter' });
      return res.json({ success: true });
    }

    if (type === 'xp_bonus') {
      const amount = Math.min(Number(payload.amount) || 0, 5000);
      if (amount <= 0) {
        return res.status(400).json({ success: false, message: 'Invalid amount' });
      }
      await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [amount, userId]);
      const [[t]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
      await ensureLeaderboardRow(userId, t.total_xp);
      await checkAndAwardAchievements(userId, t.total_xp, io);
      if (io) io.emit('leaderboard:refresh', { reason: 'xp_bonus' });
      return res.json({ success: true, totalXP: t.total_xp });
    }

    return res.status(400).json({ success: false, message: 'Unknown progress type' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Update failed' });
  }
};
