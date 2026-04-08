import pool from '../config/database.js';
import { ensureLeaderboardRow, logUserAction } from '../utils/helpers.js';

function clampInt(n, fallback = 0) {
  const x = Number(n);
  return Number.isFinite(x) ? Math.trunc(x) : fallback;
}

function safeJsonParse(v) {
  if (!v) return null;
  if (typeof v === 'object') return v;
  try {
    return JSON.parse(v);
  } catch {
    return null;
  }
}

function computeXpFromGameScore({ payload, score, maxScore }) {
  const xpReward = payload?.xpReward ?? 30;
  const max = Math.max(Number(maxScore) || 0, 1);
  const s = Number(score) || 0;
  return Math.round((s / max) * xpReward);
}

export const getAdminStudentLearning = async (req, res) => {
  try {
    const studentId = Number(req.params.id);
    if (!studentId) return res.status(400).json({ success: false, message: 'Invalid id' });

    const [courses] = await pool.query(
      'SELECT id, title, description, sort_order FROM courses ORDER BY sort_order ASC, id ASC'
    );

    const overall = { completedLessons: 0, totalLessons: 0 };
    const byCourse = [];

    for (const c of courses) {
      const [lessons] = await pool.query(
        `SELECT id, title, type, duration, video_url, description, body_content, questions, sort_order, xp_reward
         FROM lessons WHERE course_id = ? ORDER BY sort_order ASC, id ASC`,
        [c.id]
      );

      const total = lessons.length;
      overall.totalLessons += total;
      if (total === 0) continue;

      const lessonIds = lessons.map((l) => l.id);

      const [progressRows] = await pool.query(
        `SELECT lesson_id, completed, completed_at
         FROM user_lesson_progress
         WHERE user_id = ? AND lesson_id IN (?)`,
        [studentId, lessonIds]
      );

      const completionMap = {};
      const completedIdsSet = new Set();
      progressRows.forEach((r) => {
        completionMap[r.lesson_id] = { completed: !!r.completed, completedAt: r.completed_at || null };
        if (r.completed) completedIdsSet.add(r.lesson_id);
      });

      const [gameRows] = await pool.query(
        `SELECT lg.lesson_id, lg.game_type, lg.payload
         FROM lesson_games lg
         WHERE lg.lesson_id IN (?)`,
        [lessonIds]
      );
      const gameTypeMap = {};
      const hasGame = new Set();
      gameRows.forEach((g) => {
        gameTypeMap[g.lesson_id] = g.game_type;
        hasGame.add(g.lesson_id);
      });

      const [scoreRows] = await pool.query(
        `SELECT lesson_id, score, max_score, attempts
         FROM user_lesson_game_scores
         WHERE user_id = ? AND lesson_id IN (?)`,
        [studentId, lessonIds]
      );

      const scoreMap = {};
      scoreRows.forEach((s) => {
        scoreMap[s.lesson_id] = {
          score: s.score,
          maxScore: s.max_score,
          attempts: s.attempts,
        };
      });

      // unlocked logic mirrors listLessonsByCourse: sequential completion unlocks
      let prevDone = true;
      const lessonsOut = lessons.map((l, idx) => {
        const prog = completionMap[l.id];
        const completed = !!prog?.completed;

        const unlocked = idx === 0 || prevDone;
        const completedAt = prog?.completedAt ? new Date(prog.completedAt).toISOString() : null;
        if (completed) prevDone = true;
        else prevDone = idx === 0 ? true : false;

        const hasLessonGame = hasGame.has(l.id);
        const gameUnlocked = completed && hasLessonGame;

        const gameScore = scoreMap[l.id] || null;
        overall.completedLessons += completed ? 1 : 0;

        return {
          id: l.id,
          title: l.title,
          description: l.description,
          content_type: l.content_type,
          video_url: l.video_url,
          body_content: l.body_content,
          image_url: l.image_url,
          difficulty: l.difficulty,
          xp_reward: l.xp_reward,
          completed,
          completedAt,
          unlocked,
          hasGame: hasLessonGame,
          gameUnlocked,
          gameScore,
          gameType: gameTypeMap[l.id] || null,
        };
      });

      byCourse.push({
        courseId: c.id,
        title: c.title,
        description: c.description,
        totalLessons: total,
        completedLessons: lessonsOut.filter((l) => l.completed).length,
        percent: total ? Math.round((lessonsOut.filter((l) => l.completed).length / total) * 100) : 0,
        lessons: lessonsOut,
      });
    }

    const percent = overall.totalLessons ? Math.round((overall.completedLessons / overall.totalLessons) * 100) : 0;
    return res.json({
      success: true,
      studentId,
      byCourse,
      overall: {
        completedLessons: overall.completedLessons,
        totalLessons: overall.totalLessons,
        percent,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load admin learning progress' });
  }
};

export const updateAdminStudentLearning = async (req, res) => {
  const io = req.app.get('io');
  const studentId = Number(req.params.id);
  if (!studentId) return res.status(400).json({ success: false, message: 'Invalid student id' });

  const { lesson_progress = [], game_scores = [] } = req.body || {};

  if (!Array.isArray(lesson_progress) || !Array.isArray(game_scores)) {
    return res.status(400).json({ success: false, message: 'lesson_progress and game_scores must be arrays' });
  }

  try {
    const conn = await pool.getConnection();
    await conn.beginTransaction();

    const lessonIds = Array.from(new Set([...lesson_progress.map((x) => Number(x.lesson_id)).filter(Boolean)]));
    const gameLessonIds = Array.from(new Set([...game_scores.map((x) => Number(x.lesson_id)).filter(Boolean)]));
    const targetLessonIds = Array.from(new Set([...lessonIds, ...gameLessonIds]));

    if (targetLessonIds.length === 0) {
      await conn.rollback();
      conn.release();
      return res.json({ success: true });
    }

    // Fetch lessons xp_reward
    const [lessonRows] = await conn.query(
      `SELECT id, xp_reward FROM lessons WHERE id IN (?)`,
      [targetLessonIds]
    );
    const xpRewardMap = {};
    lessonRows.forEach((l) => (xpRewardMap[l.id] = Number(l.xp_reward) || 25));

    // Existing lesson completion
    const [existingProgressRows] = await conn.query(
      `SELECT lesson_id, completed
       FROM user_lesson_progress
       WHERE user_id = ? AND lesson_id IN (?)`,
      [studentId, targetLessonIds]
    );
    const existingCompletion = {};
    existingProgressRows.forEach((r) => (existingCompletion[r.lesson_id] = !!r.completed));
    const completionBefore = { ...existingCompletion };

    // Compute completion deltas and build completion update list
    const completionUpdates = [];
    let deltaXpLessons = 0;

    const completionAfter = { ...existingCompletion };
    lesson_progress.forEach((item) => {
      const lessonId = Number(item.lesson_id);
      if (!lessonId) return;
      const completed = !!item.completed;
      const prev = !!completionAfter[lessonId];
      completionAfter[lessonId] = completed;

      if (prev !== completed) {
        const xp = xpRewardMap[lessonId] ?? 25;
        deltaXpLessons += completed ? xp : -xp;
      }

      completionUpdates.push({
        lesson_id: lessonId,
        completed,
        completed_at: item.completed_at ? new Date(item.completed_at) : completed ? new Date() : null,
      });
    });

    // Upsert lesson completion
    if (completionUpdates.length > 0) {
      const values = completionUpdates.map((u) => [
        studentId,
        u.lesson_id,
        u.completed ? 1 : 0,
        u.completed_at ? u.completed_at : null,
      ]);
      await conn.query(
        `INSERT INTO user_lesson_progress (user_id, lesson_id, completed, completed_at)
         VALUES ?
         ON DUPLICATE KEY UPDATE
           completed = VALUES(completed),
           completed_at = VALUES(completed_at)`,
        [values]
      );
    }

    const completionChangedLessonIds = targetLessonIds.filter(
      (id) => !!completionBefore[id] !== !!completionAfter[id]
    );

    // Game XP delta must react to BOTH (a) score changes and (b) completion on/off.
    const gameXpLessonIds = Array.from(new Set([...gameLessonIds, ...completionChangedLessonIds]));

    let deltaXpGames = 0;

    if (gameXpLessonIds.length > 0) {
      const [existingScoreRows] = await conn.query(
        `SELECT lesson_id, score, max_score, attempts
         FROM user_lesson_game_scores
         WHERE user_id = ? AND lesson_id IN (?)`,
        [studentId, gameXpLessonIds]
      );

      const existingScoreMap = {};
      existingScoreRows.forEach((r) => {
        existingScoreMap[r.lesson_id] = {
          score: Number(r.score) || 0,
          maxScore: Number(r.max_score) || 1,
          attempts: Number(r.attempts) || 1,
        };
      });

      const [gameRows] = await conn.query(
        `SELECT lesson_id, payload
         FROM lesson_games
         WHERE lesson_id IN (?)`,
        [gameXpLessonIds]
      );
      const payloadMap = {};
      gameRows.forEach((g) => {
        payloadMap[g.lesson_id] = safeJsonParse(g.payload) || {};
      });

      const nextScoreMap = {};
      game_scores.forEach((entry) => {
        const lessonId = Number(entry.lesson_id);
        if (!lessonId) return;
        const prev = existingScoreMap[lessonId] || { score: 0, maxScore: 1, attempts: 1 };
        nextScoreMap[lessonId] = {
          score: clampInt(entry.score, 0),
          maxScore:
            entry.max_score !== undefined ? clampInt(entry.max_score, prev.maxScore) : prev.maxScore,
          attempts:
            entry.attempts !== undefined ? clampInt(entry.attempts, prev.attempts) : prev.attempts,
        };
      });

      // XP delta from completion/score changes
      gameXpLessonIds.forEach((lessonId) => {
        const payload = payloadMap[lessonId] || {};
        const prev = existingScoreMap[lessonId] || { score: 0, maxScore: 1, attempts: 1 };
        const next = nextScoreMap[lessonId] || prev;

        const oldCompleted = !!completionBefore[lessonId];
        const newCompleted = !!completionAfter[lessonId];

        const oldXp = oldCompleted
          ? computeXpFromGameScore({ payload, score: prev.score, maxScore: prev.maxScore })
          : 0;
        const newXp = newCompleted
          ? computeXpFromGameScore({ payload, score: next.score, maxScore: next.maxScore })
          : 0;

        deltaXpGames += newXp - oldXp;
      });

      // Upsert game scores only for provided game_scores entries
      const scoreValues = [];
      game_scores.forEach((entry) => {
        const lessonId = Number(entry.lesson_id);
        if (!lessonId) return;
        const next = nextScoreMap[lessonId];
        if (!next) return;
        scoreValues.push([studentId, lessonId, next.score, next.maxScore, next.attempts]);
      });

      if (scoreValues.length > 0) {
        await conn.query(
          `INSERT INTO user_lesson_game_scores (user_id, lesson_id, score, max_score, attempts)
           VALUES ?
           ON DUPLICATE KEY UPDATE
             score = VALUES(score),
             max_score = VALUES(max_score),
             attempts = VALUES(attempts)`,
          [scoreValues]
        );
      }
    }

    const [usersRows] = await conn.query('SELECT total_xp FROM users WHERE id = ?', [studentId]);
    const prevTotalXp = Number(usersRows?.[0]?.total_xp) || 0;
    const deltaTotal = deltaXpLessons + deltaXpGames;
    const nextTotalXp = Math.max(0, prevTotalXp + deltaTotal);

    if (deltaTotal !== 0) {
      await conn.query('UPDATE users SET total_xp = ? WHERE id = ?', [nextTotalXp, studentId]);
    }

    await ensureLeaderboardRow(studentId, nextTotalXp);
    await logUserAction(studentId, 'admin_learning_update', { lesson_progress, game_scores });

    await conn.commit();
    conn.release();

    if (io) {
      io.emit('learning:progress', { userId: studentId });
      io.emit('leaderboard:refresh', { reason: 'admin_learning' });
    }

    return res.json({ success: true, deltaXpLessons, deltaXpGames, totalXP: nextTotalXp });
  } catch (err) {
    console.error(err);
    try {
      // best-effort rollback
      const conn2 = await pool.getConnection();
      await conn2.rollback();
      conn2.release();
    } catch {
      // ignore
    }
    return res.status(500).json({ success: false, message: 'Failed to update admin learning progress' });
  }
};

