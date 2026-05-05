import { validationResult } from 'express-validator';
import pool from '../config/database.js';

function mapChapterRow(row) {
  return {
    id: row.id,
    courseId: row.id,
    title: row.title,
    description: row.description,
    order: row.sort_order,
    gameSlug: row.linked_game_slug || null,
    lessonCount: Number(row.lesson_count) || 0,
    xpReward: Number(row.xp_reward) || 0,
  };
}

export const listChapters = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT
         c.id,
         c.title,
         c.description,
         c.sort_order,
         c.linked_game_slug,
         c.xp_reward,
         COUNT(l.id) AS lesson_count
       FROM courses c
       LEFT JOIN lessons l ON l.course_id = c.id
       GROUP BY c.id, c.title, c.description, c.sort_order, c.linked_game_slug, c.xp_reward
       ORDER BY c.sort_order ASC, c.id ASC`
    );

    return res.json({ success: true, chapters: rows.map(mapChapterRow) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load chapters' });
  }
};

export const getChapterById = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [rows] = await pool.query(
      `SELECT
         c.id,
         c.title,
         c.description,
         c.sort_order,
         c.linked_game_slug,
         c.xp_reward,
         COUNT(l.id) AS lesson_count
       FROM courses c
       LEFT JOIN lessons l ON l.course_id = c.id
       WHERE c.id = ?
       GROUP BY c.id, c.title, c.description, c.sort_order, c.linked_game_slug, c.xp_reward`,
      [id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Chapter not found' });
    }

    return res.json({ success: true, chapter: mapChapterRow(rows[0]) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load chapter' });
  }
};

export const createChapter = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, order = 0, gameSlug = null, xpReward = 100 } = req.body;
    const [result] = await pool.query(
      `INSERT INTO courses (title, description, sort_order, content, linked_game_slug, xp_reward)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [title, description || '', Number(order) || 0, JSON.stringify({ lessons: [] }), gameSlug, xpReward]
    );

    const [rows] = await pool.query(
      `SELECT
         c.id,
         c.title,
         c.description,
         c.sort_order,
         c.linked_game_slug,
         c.xp_reward,
         0 AS lesson_count
       FROM courses c
       WHERE c.id = ?`,
      [result.insertId]
    );

    return res.status(201).json({ success: true, chapter: mapChapterRow(rows[0]) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to create chapter' });
  }
};
