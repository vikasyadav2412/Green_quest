import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { validationResult } from 'express-validator';
import pool from '../config/database.js';
import { JWT_SECRET, JWT_EXPIRES_IN } from '../config/jwt.js';
import { ensureLeaderboardRow, logUserAction } from '../utils/helpers.js';
import { normalizeEmail } from '../utils/email.js';
import { touchUserDailyStreak } from '../utils/streak.js';

const signToken = (user) =>
  jwt.sign(
    { id: user.id, email: user.email, role: user.role, name: user.name },
    JWT_SECRET,
    { expiresIn: JWT_EXPIRES_IN }
  );

// =========================
// ✅ REGISTER (ONLY STUDENT)
// =========================
export const register = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const {
      name,
      password,
      // New fields
      college_name,
      grade,
      // Legacy fields (kept for backward compatibility)
      school,
      className,
      class_name: classNameSnake,
    } = req.body;
    const email = normalizeEmail(req.body.email);

    const resolvedCollege = String(college_name ?? school ?? '').trim() || null;
    const resolvedGrade = String(grade ?? className ?? classNameSnake ?? '').trim() || null;

    // ✅ FORCE STUDENT ROLE
    const role = 'student';

    if (!resolvedCollege) {
      return res.status(400).json({ success: false, message: 'College/School is required' });
    }
    if (!resolvedGrade) {
      return res.status(400).json({ success: false, message: 'Grade/Class is required' });
    }

    let schoolId = null;
    const schoolName = resolvedCollege;
    const [sch] = await pool.query('SELECT id FROM schools WHERE name = ?', [schoolName]);
    if (sch.length) {
      schoolId = sch[0].id;
    } else {
      const [ins] = await pool.query('INSERT INTO schools (name) VALUES (?)', [schoolName]);
      schoolId = ins.insertId;
    }

    const [existing] = await pool.query(
      'SELECT id FROM users WHERE LOWER(TRIM(email)) = ?',
      [email]
    );
    if (existing.length) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const hash = await bcrypt.hash(password, 12);

    const [result] = await pool.query(
      `INSERT INTO users (name, email, password, role, school_id, class_name, college_name, grade)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [name, email, hash, role, schoolId, resolvedGrade, resolvedCollege, resolvedGrade]
    );

    const userId = result.insertId;

    await ensureLeaderboardRow(userId, 0);

    await logUserAction(userId, 'register', { role });

    const user = {
      id: userId,
      name,
      email,
      role,
      total_xp: 0,
    };

    const token = signToken(user);

    return res.status(201).json({
      success: true,
      token,
      user,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Registration failed' });
  }
};

// =========================
// ✅ LOGIN
// =========================
export const login = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }

    const email = normalizeEmail(req.body.email);
    const { password } = req.body;

    const [rows] = await pool.query(
      'SELECT id, name, email, password, role, total_xp FROM users WHERE LOWER(TRIM(email)) = ?',
      [email]
    );

    if (!rows.length) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const userDB = rows[0];

    // Only student + admin can login via this app
    if (!['student', 'admin'].includes(userDB.role)) {
      return res.status(403).json({
        success: false,
        message: 'Invalid role',
      });
    }

    const isMatch = await bcrypt.compare(password, userDB.password);

    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password' });
    }

    const user = {
      id: userDB.id,
      name: userDB.name,
      email: userDB.email,
      role: userDB.role,
      total_xp: userDB.total_xp ?? 0,
    };

    const token = signToken(user);

    await logUserAction(user.id, 'login', {});
    const streak = await touchUserDailyStreak(user.id);

    return res.json({
      success: true,
      token,
      user,
      streak,
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Login failed' });
  }
};


export const me = async (req, res) => {
  try {
    const [rows] = await pool.query(
      `SELECT id, name, email, role,
              total_xp,
              longest_streak, last_active_date,
              CASE
                WHEN last_active_date IS NULL THEN 0
                WHEN DATEDIFF(CURDATE(), last_active_date) > 1 THEN 0
                ELSE COALESCE(current_streak, 0)
              END AS effective_current_streak
       FROM users WHERE id = ?`,
      [req.user.id]
    );

    if (!rows.length) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const user = rows[0];
    return res.json({
      success: true,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        total_xp: user.total_xp ?? 0,
        currentStreak: user.effective_current_streak ?? 0,
        longestStreak: user.longest_streak ?? 0,
        lastActiveDate: user.last_active_date,
      },
    });

  } catch (err) {
    console.error(err);
    return res.status(500).json({ success: false, message: 'Failed to load user' });
  }
};
