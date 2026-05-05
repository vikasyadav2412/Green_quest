import { validationResult } from 'express-validator';
import pool from '../config/database.js';
import { mapGameRow } from '../utils/helpers.js';

const DEFAULT_GAMES = [
  {
    slug: 'resource-tycoon',
    title: 'Resource Tycoon',
    description:
      'Manage resources sustainably and build a green economy. Make strategic decisions to balance growth and environmental protection.',
    difficulty: 'Medium',
    points: 50,
    meta: {
      icon: '🌍',
      category: 'Management',
      instructions: [
        'Balance resource extraction with environmental protection',
        'Make strategic decisions to maximize sustainability',
        'Complete levels by achieving green economy goals',
      ],
      xpReward: 50,
      maxLevel: 5,
    },
  },
];

async function ensureDefaultGames(executor = pool) {
  for (const game of DEFAULT_GAMES) {
    await executor.query(
      `INSERT INTO games (slug, title, description, difficulty, points, meta)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         description = VALUES(description),
         difficulty = VALUES(difficulty),
         points = VALUES(points),
         meta = VALUES(meta)`,
      [
        game.slug,
        game.title,
        game.description,
        game.difficulty,
        game.points,
        JSON.stringify(game.meta),
      ]
    );
  }
}

export const listGames = async (req, res) => {
  try {
    await ensureDefaultGames();
    const [rows] = await pool.query('SELECT * FROM games ORDER BY id ASC');
    return res.json({ success: true, games: rows.map(mapGameRow) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load games' });
  }
};

export const createGame = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const { title, description, difficulty, points, slug, meta } = req.body;
    const base =
      title
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/(^-|-$)/g, '') || 'game';
    const sSlug = slug || `${base}-${Date.now()}`;

    const metaJson =
      meta !== undefined && meta !== null
        ? typeof meta === 'string'
          ? meta
          : JSON.stringify(meta)
        : '{}';

    await pool.query(
      `INSERT INTO games (slug, title, description, difficulty, points, meta)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [sSlug, title, description, difficulty || 'Medium', points ?? 50, metaJson]
    );

    const [rows] = await pool.query('SELECT * FROM games WHERE slug = ?', [sSlug]);
    return res.status(201).json({ success: true, game: mapGameRow(rows[0]) });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(400).json({ success: false, message: 'Slug already exists' });
    }
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to create game' });
  }
};

export const updateGame = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const id = Number(req.params.id);
    const [existing] = await pool.query('SELECT id FROM games WHERE id = ?', [id]);
    if (!existing.length) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }

    const { title, description, difficulty, points, meta } = req.body;
    const updates = [];
    const vals = [];

    if (title !== undefined) {
      updates.push('title = ?');
      vals.push(title);
    }
    if (description !== undefined) {
      updates.push('description = ?');
      vals.push(description);
    }
    if (difficulty !== undefined) {
      updates.push('difficulty = ?');
      vals.push(difficulty);
    }
    if (points !== undefined) {
      updates.push('points = ?');
      vals.push(points);
    }
    if (meta !== undefined) {
      updates.push('meta = ?');
      vals.push(typeof meta === 'string' ? meta : JSON.stringify(meta));
    }

    if (!updates.length) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    vals.push(id);
    await pool.query(`UPDATE games SET ${updates.join(', ')} WHERE id = ?`, vals);

    const [rows] = await pool.query('SELECT * FROM games WHERE id = ?', [id]);
    return res.json({ success: true, game: mapGameRow(rows[0]) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to update game' });
  }
};

export const deleteGame = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const [r] = await pool.query('DELETE FROM games WHERE id = ?', [id]);
    if (!r.affectedRows) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }
    return res.json({ success: true, message: 'Game deleted' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to delete game' });
  }
};

export const getGameBySlug = async (req, res) => {
  try {
    await ensureDefaultGames();
    const slug = req.params.slug;
    const [rows] = await pool.query('SELECT * FROM games WHERE slug = ?', [slug]);
    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'Game not found' });
    }
    return res.json({ success: true, game: mapGameRow(rows[0]) });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load game' });
  }
};
