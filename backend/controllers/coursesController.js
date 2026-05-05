import { validationResult } from 'express-validator';
import pool from '../config/database.js';

function safeJson(value, fallback) {
  if (value === null || value === undefined) return fallback;
  if (typeof value === 'object') return value;
  try {
    return JSON.parse(value);
  } catch {
    return fallback;
  }
}

function mapCourseRow(row) {
  const content = safeJson(row.content, {});
  return {
    id: row.id,
    title: row.title,
    description: row.description,
    order: row.sort_order,
    lessonCount: Number(row.lesson_count) || 0,
    chapterCount: 1,
    chapters: [
      {
        id: row.id,
        title: row.title,
        description: row.description,
        order: row.sort_order,
        lessonCount: Number(row.lesson_count) || 0,
        gameSlug: row.linked_game_slug || null,
      },
    ],
    lessons: content.lessons || [],
    game: row.linked_game_slug || content.game || null,
    xpReward: Number(row.xp_reward) || 0,
  };
}

export const listCourses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         c.id,
         c.title,
         c.description,
         c.sort_order,
         c.content,
         c.linked_game_slug,
         c.xp_reward,
         COUNT(l.id) AS lesson_count
       FROM courses c
       LEFT JOIN lessons l ON l.course_id = c.id
       GROUP BY c.id, c.title, c.description, c.sort_order, c.content, c.linked_game_slug, c.xp_reward
       ORDER BY c.sort_order ASC, c.id ASC`
    );

    return res.json({ success: true, courses: rows.map(mapCourseRow) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load courses' });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT
         c.id,
         c.title,
         c.description,
         c.sort_order,
         c.content,
         c.linked_game_slug,
         c.xp_reward,
         COUNT(l.id) AS lesson_count
       FROM courses c
       LEFT JOIN lessons l ON l.course_id = c.id
       WHERE c.id = ?
       GROUP BY c.id, c.title, c.description, c.sort_order, c.content, c.linked_game_slug, c.xp_reward`,
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }

    const course = mapCourseRow(rows[0]);

    if (req.user?.id && req.user.role === 'student') {
      const [[progressRow]] = await pool.query(
        `SELECT
           COUNT(*) AS total_lessons,
           SUM(CASE WHEN lp.completed_at IS NOT NULL OR lc.id IS NOT NULL THEN 1 ELSE 0 END) AS completed_lessons
         FROM lessons l
         LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
         LEFT JOIN lesson_completions lc ON lc.lesson_id = l.id AND lc.user_id = ?
         WHERE l.course_id = ?`,
        [req.user.id, req.user.id, id]
      );
      const totalLessons = Number(progressRow?.total_lessons) || 0;
      const completedLessons = Number(progressRow?.completed_lessons) || 0;
      course.chapterGameUnlocked = totalLessons > 0 && completedLessons === totalLessons;
      course.completedLessons = completedLessons;
      course.totalLessons = totalLessons;
    }

    return res.json({ success: true, course });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load course' });
  }
};

export const getLessonsByCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const userId = req.user?.id || null;
    const isStudent = req.user?.role === 'student';

    const [rows] = isStudent
      ? await pool.query(
          `SELECT
             l.id, l.course_id, l.title, l.type, l.duration, l.video_url, l.description, l.body_content,
             l.questions, l.sort_order, l.xp_reward,
             lp.theory_viewed_at, lp.video_watched_at, lp.mcq_passed_at, lp.mcq_score, lp.completed_at AS lp_completed_at,
             lc.completed_at AS lc_completed_at
           FROM lessons l
           LEFT JOIN lesson_progress lp ON lp.lesson_id = l.id AND lp.user_id = ?
           LEFT JOIN lesson_completions lc ON lc.lesson_id = l.id AND lc.user_id = ?
           WHERE l.course_id = ?
           ORDER BY l.sort_order ASC, l.id ASC`,
          [userId, userId, courseId]
        )
      : await pool.query(
          `SELECT
             id, course_id, title, type, duration, video_url, description, body_content,
             questions, sort_order, xp_reward
           FROM lessons
           WHERE course_id = ?
           ORDER BY sort_order ASC, id ASC`,
          [courseId]
        );

    let previousCompleted = true;
    const lessons = rows.map((row) => {
      const mcqQuestions = safeJson(row.questions, []);
      const theoryViewed = Boolean(row.theory_viewed_at);
      const videoWatched = Boolean(row.video_watched_at);
      const mcqPassed = Boolean(row.mcq_passed_at);
      const completed = Boolean(row.lp_completed_at || row.lc_completed_at);
      const completionReady = theoryViewed && videoWatched && mcqPassed;
      const unlocked = previousCompleted;
      previousCompleted = completed;

      return {
        id: row.id,
        course_id: row.course_id,
        chapterId: row.course_id,
        title: row.title,
        type: row.type,
        duration: row.duration,
        difficulty: 'Medium',
        description: row.description || null,
        theoryContent: row.body_content || row.description || '',
        videoUrl: row.video_url || null,
        mcqQuestions,
        xpReward: Number(row.xp_reward) || 0,
        unlocked,
        completed,
        completedAt: row.lp_completed_at || row.lc_completed_at || null,
        gameUnlocked: completed,
        hasGame: true,
        lessonStatus: {
          theoryViewed,
          videoWatched,
          mcqPassed,
          mcqScore: row.mcq_score ?? null,
          completionReady,
        },
      };
    });

    return res.json({ success: true, lessons });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load lessons' });
  }
};

export const createCourse = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, sort_order, content, linked_game_slug, xp_reward } = req.body;
    const contentJson = typeof content === 'string' ? content : JSON.stringify(content || { lessons: [] });

    const [result] = await pool.query(
      `INSERT INTO courses (title, description, sort_order, content, linked_game_slug, xp_reward)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description || '', sort_order ?? 0, contentJson, linked_game_slug || null, xp_reward ?? 100]
    );

    const [rows] = await pool.query(
      `SELECT
         c.id,
         c.title,
         c.description,
         c.sort_order,
         c.content,
         c.linked_game_slug,
         c.xp_reward,
         0 AS lesson_count
       FROM courses c
       WHERE c.id = ?`,
      [result.insertId]
    );

    return res.status(201).json({ success: true, course: mapCourseRow(rows[0]) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to create course' });
  }
};
