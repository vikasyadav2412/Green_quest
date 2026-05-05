import pool from '../config/database.js';
import { completeGameForUser } from '../services/gameCompletionService.js';

export async function submitScore(req, res) {
  try {
    const userId = Number(req.user?.id);
    const score = Number(req.body?.score);
    const gameIdRaw = Number(req.body?.game_id);
    const gameSlug = String(req.body?.game_slug || '').trim();

    if (!userId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    if (!Number.isFinite(score) || score < 0 || score > 1_000_000) {
      return res.status(400).json({ success: false, message: 'Invalid score' });
    }

    let gameId = gameIdRaw;
    if (!gameId && gameSlug) {
      const [rows] = await pool.query('SELECT id FROM games WHERE slug = ? LIMIT 1', [gameSlug]);
      gameId = Number(rows[0]?.id || 0);
    }
    if (!gameId) {
      return res.status(400).json({ success: false, message: 'game_id or valid game_slug is required' });
    }

    const io = req.app.get('io');
    const result = await completeGameForUser({ userId, gameId, score, completed: true }, io);
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Failed to submit score' });
  }
}
