import pool from '../config/database.js';

export async function ensureLeaderboardRow(userId, totalScore) {
  await pool.query(
    `INSERT INTO leaderboard (user_id, total_score) VALUES (?, ?)
     ON DUPLICATE KEY UPDATE total_score = VALUES(total_score), updated_at = CURRENT_TIMESTAMP`,
    [userId, totalScore]
  );
}

export async function logUserAction(userId, actionType, payload = null) {
  await pool.query(
    'INSERT INTO user_actions (user_id, action_type, payload) VALUES (?, ?, ?)',
    [userId, actionType, payload ? JSON.stringify(payload) : null]
  );
}

export function mapGameRow(row) {
  const meta = row.meta ? (typeof row.meta === 'string' ? JSON.parse(row.meta) : row.meta) : {};
  return {
    id: row.slug,
    dbId: row.id,
    name: row.title,
    title: row.title,
    description: row.description,
    difficulty: row.difficulty,
    points: row.points,
    icon: meta.icon || '🎮',
    category: meta.category || 'General',
    instructions: meta.instructions || [],
    xpReward: meta.xpReward ?? row.points,
    maxLevel: meta.maxLevel ?? 10,
    ...meta,
  };
}
