import { completeGameForUser } from '../services/gameCompletionService.js';

export async function completeGame(req, res) {
  try {
    const authUserId = req.user?.id ? Number(req.user.id) : null;
    const bodyUserId = Number(req.body?.user_id);
    const gameId = Number(req.body?.game_id);
    const score = Number(req.body?.score);
    const completed = req.body?.completed;

    if (!authUserId) {
      return res.status(401).json({ success: false, message: 'Unauthorized' });
    }
    if (!bodyUserId || bodyUserId !== authUserId) {
      return res.status(403).json({ success: false, message: 'Invalid user context' });
    }
    if (!gameId) {
      return res.status(400).json({ success: false, message: 'game_id is required' });
    }
    if (!Number.isFinite(score) || score < 0 || score > 1_000_000) {
      return res.status(400).json({ success: false, message: 'Invalid score' });
    }
    if (completed !== true) {
      return res.status(400).json({ success: false, message: 'completed must be true' });
    }

    const io = req.app.get('io');
    const result = await completeGameForUser(
      { userId: authUserId, gameId, score, completed: true },
      io
    );
    return res.status(result.status).json(result.body);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Failed to complete game' });
  }
}
