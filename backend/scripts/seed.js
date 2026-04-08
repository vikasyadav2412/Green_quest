import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';
import { readFileSync } from 'fs';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import pool from '../config/database.js';

dotenv.config();

const __dirname = dirname(fileURLToPath(import.meta.url));
const seedDir = join(__dirname, '..', 'seed');

async function main() {
  const games = JSON.parse(readFileSync(join(seedDir, 'games.json'), 'utf8'));
  const chapters = JSON.parse(readFileSync(join(seedDir, 'chapters.json'), 'utf8'));

  // =========================
  // 🏆 ACHIEVEMENTS
  // =========================
  console.log('Seeding achievements...');

  const achievements = [
    { code: 'first-milestone', name: 'First Milestone', description: 'Reach 1,000 XP', icon: '🏅', xp_threshold: 1000 },
    { code: 'xp-master', name: 'XP Master', description: 'Reach 5,000 XP', icon: '⭐', xp_threshold: 5000 },
    { code: 'xp-legend', name: 'XP Legend', description: 'Reach 10,000 XP', icon: '👑', xp_threshold: 10000 },
  ];

  for (const a of achievements) {
    await pool.query(
      `INSERT IGNORE INTO achievements (code, name, description, icon, xp_threshold)
       VALUES (?, ?, ?, ?, ?)`,
      [a.code, a.name, a.description, a.icon, a.xp_threshold]
    );
  }

  // =========================
  // 🎮 GAMES
  // =========================
  console.log('Seeding games...');

  for (const g of games) {
    const meta = {
      icon: g.icon,
      category: g.category,
      instructions: g.instructions,
      xpReward: g.xpReward,
      maxLevel: g.maxLevel,
    };

    await pool.query(
      `INSERT INTO games (slug, title, description, difficulty, points, meta)
       VALUES (?, ?, ?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         title = VALUES(title),
         description = VALUES(description),
         difficulty = VALUES(difficulty),
         points = VALUES(points),
         meta = VALUES(meta)`,
      [g.id, g.name, g.description, g.difficulty, g.xpReward ?? 50, JSON.stringify(meta)]
    );
  }

  // =========================
  // 📚 COURSES
  // =========================
  const [[{ cnt }]] = await pool.query('SELECT COUNT(*) as cnt FROM courses');

  if (Number(cnt) === 0) {
    console.log('Seeding courses...');

    for (const ch of chapters) {
      const content = {
        lessons: ch.lessons,
        game: ch.game,
      };

      const [result] = await pool.query(
        `INSERT INTO courses (title, description, sort_order, content, linked_game_slug, xp_reward)
         VALUES (?, ?, ?, ?, ?, ?)`,
        [ch.title, ch.description, ch.order, JSON.stringify(content), ch.game, ch.xpReward ?? 100]
      );

      const courseId = result.insertId;

      // Insert lessons
      for (const lesson of ch.lessons) {
        await pool.query(
          `INSERT INTO lessons (course_id, title, type, duration, video_url, description, body_content, questions, sort_order, xp_reward)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            courseId,
            lesson.title,
            lesson.type,
            lesson.duration,
            lesson.videoUrl || null,
            lesson.description || null,
            lesson.content || lesson.body_content || null,
            lesson.questions ? JSON.stringify(lesson.questions) : null,
            lesson.id, // sort_order
            lesson.xpReward || 10
          ]
        );
      }
    }
  } else {
    console.log('Courses already exist, skipping...');
  }

  // =========================
  // 👨‍💼 ADMIN USER (ONLY ROLE LEFT)
  // =========================
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@greenquest.edu';
  const adminPass = process.env.ADMIN_PASSWORD || 'ChangeMe123!';
  const adminName = process.env.ADMIN_NAME || 'System Administrator';

  console.log('Seeding admin user...');

  const hash = await bcrypt.hash(adminPass, 12);

  const [existingAdmin] = await pool.query(
    'SELECT id FROM users WHERE email = ?',
    [adminEmail]
  );

  if (!existingAdmin.length) {
    const [result] = await pool.query(
      `INSERT INTO users (name, email, password, role)
       VALUES (?, ?, ?, 'admin')`,
      [adminName, adminEmail, hash]
    );

    await pool.query(
      'INSERT IGNORE INTO leaderboard (user_id, total_score) VALUES (?, 0)',
      [result.insertId]
    );
  }

  // =========================
  // 📅 DAILY CHALLENGE
  // =========================
  const today = new Date().toISOString().slice(0, 10);

  await pool.query(
    `INSERT IGNORE INTO daily_challenges (title, description, points, challenge_date)
     VALUES (?, ?, ?, ?)`,
    ['Daily eco quiz', 'Complete any lesson today', 40, today]
  );

  console.log('✅ Seed complete. Admin:', adminEmail);
  process.exit(0);
}

main().catch((err) => {
  console.error('❌ Seed failed:', err);
  process.exit(1);
});