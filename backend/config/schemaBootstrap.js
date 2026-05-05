import pool from './database.js';

export async function ensureAppSchema() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS schools (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        location VARCHAR(255) NULL,
        status VARCHAR(50) DEFAULT 'Active',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS scores (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        game_id INT NOT NULL,
        score INT NOT NULL DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        INDEX idx_scores_user_created (user_id, created_at),
        INDEX idx_scores_game_created (game_id, created_at),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (game_id) REFERENCES games(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS daily_streaks (
        user_id INT PRIMARY KEY,
        last_played_date DATE NULL,
        games_played_today JSON NULL,
        streak_count INT NOT NULL DEFAULT 0,
        last_streak_award_date DATE NULL,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      )
    `);

    const ensureColumn = async (tableName, columnName, ddl) => {
      const [rows] = await pool.query(
        `SELECT 1
         FROM information_schema.COLUMNS
         WHERE TABLE_SCHEMA = DATABASE()
           AND TABLE_NAME = ?
           AND COLUMN_NAME = ?
         LIMIT 1`,
        [tableName, columnName]
      );
      if (!rows.length) {
        await pool.query(`ALTER TABLE ${tableName} ADD COLUMN ${ddl}`);
      }
    };

    await ensureColumn('leaderboard', 'username', 'username VARCHAR(255) NULL AFTER user_id');
    await ensureColumn('leaderboard', 'score', 'score INT NOT NULL DEFAULT 0 AFTER username');
    await ensureColumn('users', 'school_id', 'school_id INT NULL');
    await ensureColumn('users', 'class_name', 'class_name VARCHAR(100) NULL');
    await ensureColumn('users', 'college_name', 'college_name VARCHAR(255) NULL');
    await ensureColumn('users', 'grade', 'grade VARCHAR(100) NULL');

    const [schoolFk] = await pool.query(
      `SELECT 1
       FROM information_schema.KEY_COLUMN_USAGE
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'users'
         AND COLUMN_NAME = 'school_id'
         AND REFERENCED_TABLE_NAME = 'schools'
       LIMIT 1`
    );
    if (!schoolFk.length) {
      await pool.query(
        'ALTER TABLE users ADD CONSTRAINT fk_users_school_id FOREIGN KEY (school_id) REFERENCES schools(id) ON DELETE SET NULL'
      );
    }

    await pool.query(`
      UPDATE leaderboard lb
      JOIN users u ON u.id = lb.user_id
      SET lb.username = u.name,
          lb.score = COALESCE(lb.total_score, lb.score, 0)
      WHERE lb.username IS NULL OR lb.username = '' OR lb.score <> COALESCE(lb.total_score, lb.score, 0)
    `);

    const [rankColumn] = await pool.query(
      `SELECT 1
       FROM information_schema.COLUMNS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'leaderboard'
         AND COLUMN_NAME = 'rank'
       LIMIT 1`
    );
    if (!rankColumn.length) {
      await pool.query('ALTER TABLE leaderboard ADD COLUMN rank INT NULL');
    }

    const [lbIndex] = await pool.query(
      `SELECT 1
       FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'leaderboard'
         AND INDEX_NAME = 'idx_leaderboard_total_score'
       LIMIT 1`
    );
    if (!lbIndex.length) {
      await pool.query(
        'CREATE INDEX idx_leaderboard_total_score ON leaderboard (total_score DESC, user_id ASC)'
      );
    }

    const [lbScoreIndex] = await pool.query(
      `SELECT 1
       FROM information_schema.STATISTICS
       WHERE TABLE_SCHEMA = DATABASE()
         AND TABLE_NAME = 'leaderboard'
         AND INDEX_NAME = 'idx_leaderboard_score'
       LIMIT 1`
    );
    if (!lbScoreIndex.length) {
      await pool.query(
        'CREATE INDEX idx_leaderboard_score ON leaderboard (score DESC, user_id ASC)'
      );
    }

    await pool.query(`
      CREATE TABLE IF NOT EXISTS lesson_progress (
        id INT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        lesson_id INT NOT NULL,
        theory_viewed_at TIMESTAMP NULL,
        video_watched_at TIMESTAMP NULL,
        mcq_passed_at TIMESTAMP NULL,
        mcq_score INT NULL,
        completed_at TIMESTAMP NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        UNIQUE KEY uq_user_lesson_progress (user_id, lesson_id),
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (lesson_id) REFERENCES lessons(id) ON DELETE CASCADE
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS user_actions (
        id BIGINT AUTO_INCREMENT PRIMARY KEY,
        user_id INT NOT NULL,
        action_type VARCHAR(64) NOT NULL,
        payload JSON NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
        INDEX idx_user_created (user_id, created_at)
      )
    `);

    // Keep legacy user streak column aligned if it is stale.
    await pool.query(`
      UPDATE users
      SET current_streak = 0
      WHERE current_streak <> 0
        AND (
          last_active_date IS NULL
          OR DATEDIFF(CURDATE(), last_active_date) > 1
        )
    `);
  } catch (error) {
    console.error('⚠️  Failed to run ensureAppSchema (this is expected if parent tables users/lessons don\'t exist yet):', error.message || error);
    // Do not crash the server for this, so deployment can finish
  }
}
