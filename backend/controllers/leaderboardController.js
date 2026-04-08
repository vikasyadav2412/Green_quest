import pool from '../config/database.js';

export const getLeaderboard = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 200);
    const [rows] = await pool.query(
      `SELECT l.user_id, l.total_score, u.name, u.email
       FROM leaderboard l
       JOIN users u ON u.id = l.user_id
       WHERE u.role = 'student'
       ORDER BY l.total_score DESC
       LIMIT ?`,
      [limit]
    );

    const ranked = rows.map((r, i) => ({
      rank: i + 1,
      userId: r.user_id,
      name: r.name,
      xp: r.total_score,
      total_score: r.total_score,
    }));

    return res.json({ success: true, leaderboard: ranked });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load leaderboard' });
  }
};
