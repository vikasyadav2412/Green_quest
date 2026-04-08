import pool from '../config/database.js';
import { logUserAction, ensureLeaderboardRow } from '../utils/helpers.js';

export const listDaily = async (req, res) => {
  try {
    const today = new Date().toISOString().slice(0, 10);
    const [rows] = await pool.query(
      'SELECT id, title, description, points, challenge_date FROM daily_challenges WHERE challenge_date = ?',
      [today]
    );
    if (!rows.length) {
      return res.json({ success: true, challenges: [], date: today });
    }
    const userId = req.user?.id;
    let completed = new Set();
    if (userId && rows.length) {
      const ids = rows.map((r) => r.id);
      const [done] = await pool.query(
        `SELECT challenge_id FROM user_daily_challenges WHERE user_id = ? AND challenge_id IN (${ids.map(() => '?').join(',')})`,
        [userId, ...ids]
      );
      completed = new Set(done.map((d) => d.challenge_id));
    }
    const challenges = rows.map((c) => ({
      ...c,
      completed: completed.has(c.id),
    }));
    return res.json({ success: true, challenges, date: today });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed' });
  }
};

export const completeDaily = async (req, res) => {
  try {
    const userId = req.user.id;
    const challengeId = Number(req.params.id);
    const today = new Date().toISOString().slice(0, 10);
    const [ch] = await pool.query(
      'SELECT id, points, challenge_date FROM daily_challenges WHERE id = ? AND challenge_date = ?',
      [challengeId, today]
    );
    if (!ch.length) {
      return res.status(404).json({ success: false, message: 'Challenge not found for today' });
    }

    try {
      await pool.query(
        'INSERT INTO user_daily_challenges (user_id, challenge_id) VALUES (?, ?)',
        [userId, challengeId]
      );
    } catch (e) {
      if (e.code === 'ER_DUP_ENTRY') {
        return res.json({ success: true, message: 'Already completed' });
      }
      throw e;
    }

    const pts = ch[0].points || 50;
    await pool.query('UPDATE users SET total_xp = total_xp + ? WHERE id = ?', [pts, userId]);
    const [[u]] = await pool.query('SELECT total_xp FROM users WHERE id = ?', [userId]);
    await ensureLeaderboardRow(userId, u.total_xp);
    await logUserAction(userId, 'daily_challenge', { challengeId });

    const io = req.app.get('io');
    if (io) io.emit('leaderboard:refresh', { reason: 'daily' });

    return res.json({ success: true, pointsEarned: pts });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed' });
  }
};
