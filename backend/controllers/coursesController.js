import { validationResult } from 'express-validator';
import pool from '../config/database.js';

export const listCourses = async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, title, description, sort_order, content, linked_game_slug, xp_reward FROM courses ORDER BY sort_order ASC, id ASC'
    );
    const normalized = rows.map((r) => {
      const content =
        typeof r.content === 'string' ? JSON.parse(r.content) : r.content || {};
      return {
        id: r.id,
        title: r.title,
        description: r.description,
        order: r.sort_order,
        lessons: content.lessons || [],
        game: r.linked_game_slug || content.game,
        xpReward: r.xp_reward,
      };
    });

    return res.json({ success: true, courses: normalized });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load courses' });
  }
};

export const getCourseById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      'SELECT id, title, description, sort_order, content, linked_game_slug, xp_reward FROM courses WHERE id = ?',
      [id]
    );
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Course not found' });
    }
    const r = rows[0];
    const content = typeof r.content === 'string' ? JSON.parse(r.content) : r.content || {};
    return res.json({
      success: true,
      course: {
        id: r.id,
        title: r.title,
        description: r.description,
        order: r.sort_order,
        lessons: content.lessons || [],
        game: r.linked_game_slug || content.game,
        xpReward: r.xp_reward,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load course' });
  }
};

export const getLessonsByCourse = async (req, res) => {
  try {
    const courseId = Number(req.params.id);
    const [rows] = await pool.query(
      'SELECT id, title, type, duration, video_url, description, body_content, questions, sort_order, xp_reward FROM lessons WHERE course_id = ? ORDER BY sort_order ASC, id ASC',
      [courseId]
    );
    return res.json({ success: true, lessons: rows });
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
      [
        title,
        description || '',
        sort_order ?? 0,
        contentJson,
        linked_game_slug || null,
        xp_reward ?? 100,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM courses WHERE id = ?', [result.insertId]);
    const r = rows[0];
    const c = typeof r.content === 'string' ? JSON.parse(r.content) : r.content;
    return res.status(201).json({
      success: true,
      course: {
        id: r.id,
        title: r.title,
        description: r.description,
        order: r.sort_order,
        lessons: c.lessons || [],
        game: r.linked_game_slug || c.game,
        xpReward: r.xp_reward,
      },
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to create course' });
  }
};
