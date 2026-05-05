import pool from '../config/database.js';

export async function ensureLeaderboardRow(userId, totalScore, executor = pool) {
  await executor.query(
    `INSERT INTO leaderboard (user_id, username, total_score, score)
     SELECT id, name, ?, ?
     FROM users
     WHERE id = ?
     ON DUPLICATE KEY UPDATE
       username = VALUES(username),
       total_score = VALUES(total_score),
       score = VALUES(score),
       updated_at = CURRENT_TIMESTAMP`,
    [totalScore, totalScore, userId]
  );
}

export async function logUserAction(userId, actionType, payload = null, executor = pool) {
  try {
    await executor.query(
      'INSERT INTO user_actions (user_id, action_type, payload) VALUES (?, ?, ?)',
      [userId, actionType, payload ? JSON.stringify(payload) : null]
    );
  } catch (error) {
    // Analytics/logging should never block core auth/game flows.
    console.warn('logUserAction skipped:', error?.message || error);
  }
}

export function mapGameRow(row) {
  let meta = {};
  if (row.meta && typeof row.meta === 'object') {
    meta = row.meta;
  } else if (typeof row.meta === 'string' && row.meta.trim()) {
    try {
      meta = JSON.parse(row.meta);
    } catch {
      meta = {};
    }
  }
  return {
    id: row.slug,
    slug: row.slug,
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
