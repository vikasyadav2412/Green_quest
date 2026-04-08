import pool from '../config/database.js';

export const listSchools = async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT s.id, s.name, s.location, s.status,
        SUM(CASE WHEN u.role = 'student' THEN 1 ELSE 0 END) AS students,
        SUM(CASE WHEN u.role = 'teacher' THEN 1 ELSE 0 END) AS teachers
      FROM schools s
      LEFT JOIN users u ON u.school_id = s.id
      GROUP BY s.id, s.name, s.location, s.status
      ORDER BY s.name
    `);
    return res.json({
      success: true,
      schools: rows.map((r) => ({
        id: r.id,
        name: r.name,
        location: r.location,
        status: r.status,
        students: Number(r.students) || 0,
        teachers: Number(r.teachers) || 0,
      })),
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load schools' });
  }
};

export const createSchool = async (req, res) => {
  try {
    const { name, location, status } = req.body;
    if (!name?.trim()) {
      return res.status(400).json({ success: false, message: 'Name required' });
    }
    const [r] = await pool.query(
      'INSERT INTO schools (name, location, status) VALUES (?, ?, ?)',
      [name.trim(), location || null, status || 'Active']
    );
    return res.status(201).json({ success: true, id: r.insertId });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to create school' });
  }
};
