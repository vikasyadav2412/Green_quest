import pool from '../config/database.js';
import { ensureLeaderboardRow, logUserAction } from '../utils/helpers.js';

function toDateKey(value) {
  if (!value) return null;
  return String(value).slice(0, 10);
}

export async function completeGameForUser({ userId, gameId, score, completed }, io = null) {
  const safeScore = Math.max(0, Math.floor(Number(score) || 0));
  const isCompleted = Boolean(completed);

  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();

    const [users] = await connection.query('SELECT id FROM users WHERE id = ? AND role = "student"', [userId]);
    if (!users.length) {
      await connection.rollback();
      return { status: 404, body: { success: false, message: 'Student user not found' } };
    }

    const [games] = await connection.query('SELECT id, slug FROM games WHERE id = ?', [gameId]);
    if (!games.length) {
      await connection.rollback();
      return { status: 404, body: { success: false, message: 'Game not found' } };
    }
    const gameSlug = games[0].slug;

    const [todayRows] = await connection.query('SELECT CURDATE() AS today');
    const today = toDateKey(todayRows[0]?.today);

    const [dupeRows] = await connection.query(
      `SELECT id
       FROM scores
       WHERE user_id = ?
         AND game_id = ?
         AND score = ?
         AND created_at >= DATE_SUB(NOW(), INTERVAL 10 SECOND)
       ORDER BY id DESC
       LIMIT 1`,
      [userId, gameId, safeScore]
    );
    if (dupeRows.length) {
      await connection.rollback();
      return {
        status: 200,
        body: {
          success: true,
          message: 'Duplicate submission ignored',
          duplicate: true,
        },
      };
    }

    await connection.query(
      `INSERT INTO scores (user_id, game_id, score, created_at)
       VALUES (?, ?, ?, NOW())`,
      [userId, gameId, safeScore]
    );

    await connection.query(
      `INSERT INTO progress (user_id, game_id, status, score, current_level, plays)
       VALUES (?, ?, ?, ?, 1, 1)
       ON DUPLICATE KEY UPDATE
         status = IF(VALUES(status) = 'completed', 'completed', progress.status),
         score = GREATEST(progress.score, VALUES(score)),
         plays = progress.plays + 1`,
      [userId, gameId, isCompleted ? 'completed' : 'in_progress', safeScore]
    );

    await connection.query(
      `INSERT INTO daily_streaks (user_id, last_played_date, games_played_today, streak_count, last_streak_award_date)
       VALUES (?, CURDATE(), JSON_ARRAY(), 0, NULL)
       ON DUPLICATE KEY UPDATE user_id = VALUES(user_id)`,
      [userId]
    );

    const [streakRows] = await connection.query(
      `SELECT user_id, last_played_date, games_played_today, streak_count, last_streak_award_date
       FROM daily_streaks
       WHERE user_id = ?
       FOR UPDATE`,
      [userId]
    );
    const streakRow = streakRows[0];

    let streakCount = Number(streakRow.streak_count) || 0;
    const lastPlayedDate = toDateKey(streakRow.last_played_date);
    const lastAwardDate = toDateKey(streakRow.last_streak_award_date);
    let gamesPlayedToday = [];

    if (lastPlayedDate !== today) {
      const [yesterdayRows] = await connection.query('SELECT DATE_SUB(CURDATE(), INTERVAL 1 DAY) AS yesterday');
      const yesterday = toDateKey(yesterdayRows[0]?.yesterday);
      if (lastPlayedDate !== yesterday) {
        streakCount = 0;
      }
    } else if (streakRow.games_played_today) {
      try {
        gamesPlayedToday = JSON.parse(streakRow.games_played_today);
      } catch {
        gamesPlayedToday = [];
      }
    }

    if (!gamesPlayedToday.includes(gameId)) {
      gamesPlayedToday.push(gameId);
    }
    gamesPlayedToday = Array.from(new Set(gamesPlayedToday));

    if (gamesPlayedToday.length >= 3 && lastAwardDate !== today) {
      streakCount += 1;
    }

    await connection.query(
      `UPDATE daily_streaks
       SET last_played_date = CURDATE(),
           games_played_today = ?,
           streak_count = ?,
           last_streak_award_date = CASE
             WHEN ? >= 3 AND (last_streak_award_date IS NULL OR DATE(last_streak_award_date) <> CURDATE())
             THEN CURDATE()
             ELSE last_streak_award_date
           END
       WHERE user_id = ?`,
      [JSON.stringify(gamesPlayedToday), streakCount, gamesPlayedToday.length, userId]
    );

    const [totals] = await connection.query(
      'SELECT COALESCE(SUM(score), 0) AS total_score FROM scores WHERE user_id = ?',
      [userId]
    );
    const totalScore = Number(totals[0]?.total_score) || 0;
    await ensureLeaderboardRow(userId, totalScore, connection);

    await connection.query('UPDATE users SET total_xp = ? WHERE id = ?', [totalScore, userId]);
    await logUserAction(userId, 'game:complete', { gameId, gameSlug, score: safeScore, completed: isCompleted }, connection);

    await connection.commit();

    if (io) {
      io.emit('leaderboard:refresh', { reason: 'game_complete', userId, gameId });
      io.to(`user:${userId}`).emit('progress:updated', { gameId, score: safeScore });
    }

    return {
      status: 200,
      body: {
        success: true,
        data: {
          user_id: userId,
          game_id: gameId,
          score: safeScore,
          total_score: totalScore,
          streak_count: streakCount,
          unique_games_today: gamesPlayedToday.length,
        },
      },
    };
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
