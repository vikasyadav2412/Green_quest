import pool from '../config/database.js';

export const listAchievements = async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT id, code, name, description, icon, xp_threshold FROM achievements ORDER BY xp_threshold ASC');
    return res.json({ success: true, achievements: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load achievements' });
  }
};

export const myAchievements = async (req, res) => {
  try {
    const userId = req.user.id;
    const [rows] = await pool.query(
      `SELECT a.code, a.name, a.description, a.icon, ua.earned_at
       FROM user_achievements ua
       JOIN achievements a ON a.id = ua.achievement_id
       WHERE ua.user_id = ?
       ORDER BY ua.earned_at DESC`,
      [userId]
    );
    return res.json({ success: true, achievements: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed' });
  }
};
