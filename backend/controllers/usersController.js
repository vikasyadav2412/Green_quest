import pool from '../config/database.js';

// =========================
// 📌 GET ALL STUDENTS
// =========================
export const listStudents = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT u.id, u.name, u.email, u.class_name, u.total_xp, u.created_at,
        u.college_name, u.grade,
        s.name AS school_name, s.id AS school_id
       FROM users u
       LEFT JOIN schools s ON s.id = u.school_id
       WHERE u.role = 'student'
       ORDER BY u.name`
    );

    return res.json({ success: true, students: rows });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load students' });
  }
};

// =========================
// 📌 UPDATE STUDENT
// =========================
export const updateStudent = async (req, res) => {
  try {
    const id = Number(req.params.id);
    const { name, email, class_name, school_id, college_name, grade } = req.body;

    const fields = [];
    const vals = [];

    if (name !== undefined) {
      fields.push('name = ?');
      vals.push(name);
    }

    if (email !== undefined) {
      fields.push('email = ?');
      vals.push(email);
    }

    if (college_name !== undefined) {
      const cn = String(college_name).trim();
      if (!cn) {
        return res.status(400).json({ success: false, message: 'college_name cannot be empty' });
      }

      const [sch] = await pool.query('SELECT id FROM schools WHERE name = ?', [cn]);
      let resolvedSchoolId = null;
      if (sch.length) {
        resolvedSchoolId = sch[0].id;
      } else {
        const [ins] = await pool.query('INSERT INTO schools (name) VALUES (?)', [cn]);
        resolvedSchoolId = ins.insertId;
      }

      fields.push('college_name = ?');
      vals.push(cn);

      fields.push('school_id = ?');
      vals.push(resolvedSchoolId);
    }

    if (grade !== undefined) {
      const gr = String(grade).trim();
      if (!gr) {
        return res.status(400).json({ success: false, message: 'grade cannot be empty' });
      }
      fields.push('grade = ?');
      vals.push(gr);
      fields.push('class_name = ?');
      vals.push(gr);
    } else if (class_name !== undefined) {
      const cn = String(class_name).trim();
      if (!cn) {
        return res.status(400).json({ success: false, message: 'class_name cannot be empty' });
      }
      fields.push('class_name = ?');
      vals.push(cn);
    }

    if (school_id !== undefined && school_id !== null) {
      fields.push('school_id = ?');
      vals.push(school_id);
    }

    if (!fields.length) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    vals.push(id);

    const [result] = await pool.query(
      `UPDATE users SET ${fields.join(', ')} WHERE id = ? AND role = 'student'`,
      vals
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    return res.json({ success: true });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: 'Update failed'
    });
  }
};

// =========================
// 📌 DELETE STUDENT
// =========================
export const deleteStudent = async (req, res) => {
  try {
    const id = Number(req.params.id);

    const [result] = await pool.query(
      'DELETE FROM users WHERE id = ? AND role = ?',
      [id, 'student']
    );

    if (!result.affectedRows) {
      return res.status(404).json({
        success: false,
        message: 'Student not found'
      });
    }

    return res.json({ success: true });

  } catch (err) {
    console.error(err);
    return res.status(500).json({
      success: false,
      message: 'Delete failed'
    });
  }
};